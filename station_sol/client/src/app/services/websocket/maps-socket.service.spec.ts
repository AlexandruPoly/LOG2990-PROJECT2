import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { MapsSocketService } from './maps-socket.service';
import { WebSocketManagerService } from './websocket-manager.service';

describe('MapsSocketService', () => {
  let service: MapsSocketService;
  const wsSpy = { connect: jasmine.createSpy('connect').and.returnValue(of({})) };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: WebSocketManagerService, useValue: wsSpy }, MapsSocketService],
    });
    service = TestBed.inject(MapsSocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('connect should call wsManager.connect', (done) => {
    service.connect().subscribe(() => {
      expect(wsSpy.connect).toHaveBeenCalledWith('maps');
      done();
    });
  });

  it('connect propagates errors from wsManager', (done) => {
    wsSpy.connect.and.returnValue(throwError(() => new Error('ws-fail')));
    service.connect().subscribe({
      next: () => fail('should not succeed'),
      error: (e: unknown) => {
        expect(e).toBeTruthy();
        done();
      },
    });
  });
});
