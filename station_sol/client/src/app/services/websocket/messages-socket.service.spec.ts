import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MessagesSocketService } from './messages-socket.service';
import { WebSocketManagerService } from './websocket-manager.service';

describe('MessagesSocketService', () => {
  let service: MessagesSocketService;
  const wsSpy = { connect: jasmine.createSpy('connect').and.returnValue(of({})) };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: WebSocketManagerService, useValue: wsSpy }, MessagesSocketService],
    });
    service = TestBed.inject(MessagesSocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('connect should call wsManager.connect', (done) => {
    service.connect().subscribe(() => {
      expect(wsSpy.connect).toHaveBeenCalledWith('messages');
      done();
    });
  });
});
