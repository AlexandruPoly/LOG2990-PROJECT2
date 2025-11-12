import { TestBed } from '@angular/core/testing';
import { PresenceSocketService } from './presence-socket.service';
import { WebSocketManagerService } from './websocket-manager.service';
import { of, Subject } from 'rxjs';

describe('PresenceSocketService', () => {
  let service: PresenceSocketService;
  let wsSpy: jasmine.SpyObj<WebSocketManagerService>;

  beforeEach(() => {
    wsSpy = jasmine.createSpyObj<WebSocketManagerService>('WebSocketManagerService', ['connect']);
    TestBed.configureTestingModule({
      providers: [
        PresenceSocketService,
        { provide: WebSocketManagerService, useValue: wsSpy },
      ],
    });
    service = TestBed.inject(PresenceSocketService);
  });

  it('maps role message to primary true', (done) => {
    wsSpy.connect.and.returnValue(of({ type: 'role', primary: true }));
    service.connect().subscribe((isPrimary) => {
      expect(isPrimary).toBeTrue();
      done();
    });
  });

  it('non-role message maps to false', (done) => {
    wsSpy.connect.and.returnValue(of({ type: 'other' }));
    service.connect().subscribe((isPrimary) => {
      expect(isPrimary).toBeFalse();
      done();
    });
  });

  it('emits only on changes thanks to distinctUntilChanged', (done) => {
    const stream = new Subject<{ type: string; primary?: boolean }>();
    wsSpy.connect.and.returnValue(stream as unknown as ReturnType<WebSocketManagerService['connect']>);

    const received: boolean[] = [];
    
    service.connect().subscribe();
    service.isPrimary$.subscribe((v) => received.push(v));

    
    stream.next({ type: 'role', primary: true }); 
    stream.next({ type: 'role', primary: true }); 
    stream.next({ type: 'role', primary: false }); 
    stream.next({ type: 'role', primary: false }); 

    setTimeout(() => {
      
      expect(received).toEqual([false, true, false]);
      done();
    }, 0);
  });

  it('null message maps safely to false', (done) => {
    wsSpy.connect.and.returnValue(of(null as unknown as { type: string }));
    service.connect().subscribe((isPrimary) => {
      expect(isPrimary).toBeFalse();
      done();
    });
  });

  it('role message without primary flag maps to false', (done) => {
    wsSpy.connect.and.returnValue(of({ type: 'role' }));
    service.connect().subscribe((isPrimary) => {
      expect(isPrimary).toBeFalse();
      done();
    });
  });
});