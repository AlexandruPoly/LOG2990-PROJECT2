import { TestBed } from '@angular/core/testing';
import { RobotsService } from './robots';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { Subject } from 'rxjs';
import type { WsRobot } from 'types/websocket';

describe('RobotsService', () => {
  let service: RobotsService;
  let subj: Subject<WsRobot>;

  beforeEach(() => {
    subj = new Subject<WsRobot>();
    const robotsSocketMock = {
      connect: jasmine.createSpy('connect').and.returnValue(subj.asObservable()),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: RobotsSocketService, useValue: robotsSocketMock }, RobotsService],
    });
    service = TestBed.inject(RobotsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('connect and handleRobotUpdate populate robots computed', () => {
    service.connect().subscribe();

    subj.next({
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 0, y: 0, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot);
    subj.next({
      robot_id: 'limo2',
      name: 'limo2',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 0, y: 0, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot);

    const list = service.robots();
    expect(list.some((r) => r.robot_id === 'limo1')).toBeTrue();
    expect(list.some((r) => r.robot_id === 'limo2')).toBeTrue();
  });

  it('getRobotById returns computed robot', () => {
    service.connect().subscribe();
    subj.next({
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 1, y: 2, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot);

    const c = service.getRobotById('limo1');
    expect(c()).toBeDefined();
    expect(c()!.robot_id).toBe('limo1');
  });

  it('disconnect stops updating robots', () => {
    // start the service internal subscription without adding our own subscriber
    service.connect();
    subj.next({
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 0, y: 0, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot);

    service.disconnect();
    subj.next({
      robot_id: 'limo2',
      name: 'limo2',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 5, y: 5, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot);

    const list = service.robots();
    expect(list.some((r) => r.robot_id === 'limo2')).toBeFalse();
  });

  it('batteryPercent returns battery level', () => {
    const robot = { robot_id: 'limo1', battery_level: 0.5 } as unknown as WsRobot;
    expect(service.batteryPercent(robot)).toBe(0.5);
  });
});
