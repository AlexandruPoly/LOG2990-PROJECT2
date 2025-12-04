import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { throwError } from 'rxjs';
import { RobotsSocketService } from './robots-socket.service';
import { WebSocketManagerService } from './websocket-manager.service';

describe('RobotsSocketService', () => {
  let service: RobotsSocketService;
  const wsSpy = { connect: jasmine.createSpy('connect').and.returnValue(of({})) };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: WebSocketManagerService, useValue: wsSpy }, RobotsSocketService],
    });
    service = TestBed.inject(RobotsSocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('connect should call wsManager.connect', (done) => {
    service.connect().subscribe(() => {
      expect(wsSpy.connect).toHaveBeenCalledWith('robots');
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
