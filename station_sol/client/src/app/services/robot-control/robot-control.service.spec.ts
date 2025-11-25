import { TestBed } from '@angular/core/testing';
import { RobotControlService } from './robot-control.service';
import { Requests } from '@app/services/requests/requests.service';
import { of } from 'rxjs';

describe('RobotControlService', () => {
  let service: RobotControlService;
  let requestsMock: jasmine.SpyObj<Requests>;

  beforeEach(() => {
    requestsMock = jasmine.createSpyObj('Requests', ['post']);

    TestBed.configureTestingModule({
      providers: [RobotControlService, { provide: Requests, useValue: requestsMock }],
    });

    service = TestBed.inject(RobotControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start mission for specified robots', () => {
    const mockResponse = { status: 'sent' };
    requestsMock.post.and.returnValue(of(mockResponse));

    service.startMission(['limo1', 'limo2']).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(requestsMock.post).toHaveBeenCalledWith('robots/start', {
      robot_ids: ['limo1', 'limo2'],
    });
  });

  it('should stop all robots', () => {
    const mockResponse = { status: 'sent' };
    requestsMock.post.and.returnValue(of(mockResponse));

    service.stopAll().subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(requestsMock.post).toHaveBeenCalledWith('robots/stop', { robot_ids: ['all'] });
  });

  it('should send identify command', () => {
    const mockResponse = { status: 'sent' };
    requestsMock.post.and.returnValue(of(mockResponse));

    service.identify(['limo1']).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(requestsMock.post).toHaveBeenCalledWith('robots/identify', { robot_ids: ['limo1'] });
  });
});
