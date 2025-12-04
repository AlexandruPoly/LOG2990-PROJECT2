import { TestBed } from '@angular/core/testing';
import { RobotApiService } from './robot-api.service';
import { Requests } from '@app/services/requests/requests.service';
import { of } from 'rxjs';

describe('RobotControlService', () => {
  let service: RobotApiService;
  let requestsMock: jasmine.SpyObj<Requests>;

  beforeEach(() => {
    requestsMock = jasmine.createSpyObj('Requests', ['post', 'get']);

    TestBed.configureTestingModule({
      providers: [RobotApiService, { provide: Requests, useValue: requestsMock }],
    });

    service = TestBed.inject(RobotApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start mission for specified robots', () => {
    const mockResponse = { status: 'sent' };
    requestsMock.post.and.returnValue(of(mockResponse));

    service.startMission().subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(requestsMock.post).toHaveBeenCalledWith('robots/start', {
      robot_ids: ['limo1', 'limo2'],
    });
  });

  it('should stop all robots', () => {
    const mockResponse = { status: 'sent' };
    requestsMock.post.and.returnValue(of(mockResponse));

    service.stopMission().subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(requestsMock.post).toHaveBeenCalledWith('robots/stop', {
      robot_ids: ['limo1', 'limo2'],
    });
  });

  it('should send identify command', () => {
    const mockResponse = { status: 'sent' };
    requestsMock.post.and.returnValue(of(mockResponse));

    service.identify({ robot_ids: ['limo1'] }).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    expect(requestsMock.post).toHaveBeenCalledWith('robots/identify', { robot_ids: ['limo1'] });
  });

  it('should send goal pose', () => {
    const mockResponse = { status: 'ok' };
    requestsMock.post.and.returnValue(of(mockResponse));
    service
      .sendGoalPose({ robot_id: 'limo1', x: 1, y: 2, theta: 0 })
      .subscribe((r) => expect(r).toEqual(mockResponse));
    expect(requestsMock.post).toHaveBeenCalledWith('robots/goal_pose', {
      robot_id: 'limo1',
      x: 1,
      y: 2,
      theta: 0,
    });
  });

  it('should send trajectory', () => {
    const mockResponse = { status: 'ok' };
    requestsMock.post.and.returnValue(of(mockResponse));
    service
      .sendTrajectory({ robot_id: 'limo1', waypoints: [{ x: 1, y: 2, theta: 0 }] })
      .subscribe((r) => expect(r).toEqual(mockResponse));
    expect(requestsMock.post).toHaveBeenCalledWith('robots/trajectory', {
      robot_id: 'limo1',
      waypoints: [{ x: 1, y: 2, theta: 0 }],
    });
  });

  it('should return to base', () => {
    const mockResponse = { status: 'ok' };
    requestsMock.post.and.returnValue(of(mockResponse));
    service.returnToBase({ robot_id: 'limo1' }).subscribe((r) => expect(r).toEqual(mockResponse));
    expect(requestsMock.post).toHaveBeenCalledWith('robots/return_to_base', { robot_id: 'limo1' });
  });

  it('should get robot state and p2p', () => {
    requestsMock.get.and.returnValue(of({}));
    service.getRobotState('limo1').subscribe();
    expect(requestsMock.get).toHaveBeenCalledWith('robots/limo1');

    requestsMock.post.and.returnValue(of({}));
    service.p2p().subscribe();
    expect(requestsMock.post).toHaveBeenCalledWith('robots/p2p', { robot_ids: ['limo1'] });
  });
});
