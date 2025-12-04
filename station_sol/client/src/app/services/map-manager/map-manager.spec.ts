import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MapManagerService } from './map-manager';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { RobotsService } from '@app/services/robots/robots';
import { TrajectoryService } from '@app/services/state/trajectory.service';
import { WsMapUpdate, WsRobot } from 'types/websocket';
import { Waypoint } from '@app/models/api-types';

describe('MapManagerService', () => {
  let service: MapManagerService;

  const mapsSocketSpy = {
    connect: jasmine.createSpy('connect').and.returnValue(
      of({
        robot: 'merged',
        width: 400,
        height: 400,
        resolution: 1,
        origin_x: 0,
        origin_y: 0,
        data: Array.from({ length: 400 }, () => Array.from({ length: 400 }, () => 0)),
      }),
    ),
  };
  const robotsSpy = {
    connect: jasmine.createSpy('connect').and.returnValue(
      of({
        robot_id: 'limo1',
        name: 'limo1',
        state: 'waiting',
        battery_level: 1,
        distance_traveled: 0,
        mission_id: null,
        pose: { x: 0, y: 0, yaw: 0 },
        start_pose: { x: 0, y: 0, yaw: 0 },
        trajectory: [],
      }),
    ),
  };
  const trajectorySpy = {
    waypoints$: of([]),
    subscribe: () => ({ unsubscribe() {} }),
    setTrajectoryMode: () => {},
    clearWaypoints: () => {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MapManagerService,
        { provide: MapsSocketService, useValue: mapsSocketSpy },
        { provide: RobotsService, useValue: robotsSpy },
        { provide: TrajectoryService, useValue: trajectorySpy },
      ],
    });

    service = TestBed.inject(MapManagerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register canvas and render map', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    service.registerCanvas(canvas);

    const ctx = service.renderMap();
    expect(ctx).not.toBeNull();
    if (ctx) {
      // draw a start pose and robot to exercise rendering functions
      service.startPoses['limo1'] = { x: 0, y: 0 };
      service.poses['limo1'] = {
        robot_id: 'limo1',
        name: 'limo1',
        state: 'waiting',
        battery_level: 1,
        distance_traveled: 0,
        mission_id: null,
        pose: { x: 0, y: 0, yaw: 0 },
        start_pose: { x: 0, y: 0, yaw: 0 },
        trajectory: [],
      } as WsRobot;
      service.draw();
    }
  });

  it('canvasClickToWorld and getRobotAtPixel behave as expected', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    service.registerCanvas(canvas);

    // renderMap sets transform; ensure map exists from mock
    const ctx = service.renderMap();
    expect(ctx).not.toBeNull();

    // Click near center should map into world coords (not null)
    const world = service.canvasClickToWorld(50, 50);
    expect(world).not.toBeNull();

    // Place a robot at the same world coords and ensure hit test finds it
    const w = world!;
    service.poses['limo1'] = {
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: w.x, y: w.y, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot;

    const robotId = service.getRobotAtPixel(50, 50);
    expect(robotId).toBe('limo1');
  });

  it('setClickMode clears trajectory when leaving trajectory mode', () => {
    // Set to trajectory and add a waypoint
    service.setClickMode('trajectory');
    service.trajectoryWaypoints = [{ x: 1, y: 1, theta: 0 } as Waypoint];

    // Switch away from trajectory
    service.setClickMode('select');
    expect(service.trajectoryWaypoints.length).toBe(0);
  });

  it('geofence small area shows alert', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    // make getBoundingClientRect predictable
    spyOn(canvas, 'getBoundingClientRect').and.returnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
    } as unknown as DOMRect);
    // override map to a small one for this test
    service.map = {
      robot: 'merged',
      width: 1,
      height: 1,
      resolution: 1,
      origin_x: 0,
      origin_y: 0,
      data: [[0]],
    } as WsMapUpdate;
    service.registerCanvas(canvas);
    service.setClickMode('geofence');

    spyOn(window, 'alert');

    // simulate small drag (area < 4 m^2)
    const down = new MouseEvent('mousedown', { clientX: 10, clientY: 10, button: 0 });
    service.handleCanvasMouseDown(down);
    const move = new MouseEvent('mousemove', { clientX: 12, clientY: 12 });
    service.handleCanvasMouseMove(move);
    const up = new MouseEvent('mouseup', { clientX: 12, clientY: 12 });
    service.handleCanvasMouseUp(up);

    expect(window.alert).toHaveBeenCalled();
  });

  it('geofence large area sends fetch and sets geofenceWorld', async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    spyOn(canvas, 'getBoundingClientRect').and.returnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 400,
    } as unknown as DOMRect);
    service.registerCanvas(canvas);
    service.setClickMode('geofence');

    const fetchSpy = spyOn(window, 'fetch').and.returnValue(
      Promise.resolve(new Response(JSON.stringify({ ok: true }))),
    );

    // simulate larger drag
    service.handleCanvasMouseDown(new MouseEvent('mousedown', { clientX: 10, clientY: 10 }));
    service.handleCanvasMouseMove(new MouseEvent('mousemove', { clientX: 200, clientY: 200 }));
    await service.handleCanvasMouseUp(new MouseEvent('mouseup', { clientX: 200, clientY: 200 }));

    expect(fetchSpy).toHaveBeenCalled();
    expect(service.geofenceWorld).not.toBeNull();
  });

  it('renders trajectory and start poses without errors', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    spyOn(canvas, 'getBoundingClientRect').and.returnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 400,
    } as unknown as DOMRect);
    service.registerCanvas(canvas);

    // set a robot pose and trajectory
    service.poses['limo1'] = {
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 10, y: 10, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot;

    service.startPoses['limo1'] = { x: 10, y: 10 };
    service.trajectoryWaypoints = [{ x: 20, y: 20, theta: 0 } as Waypoint];

    // force draw and ensure no exceptions
    expect(() => service.draw()).not.toThrow();
  });

  it('isRobotOutsideGeofence returns correct boolean', () => {
    service.geofenceWorld = { x1: 0, y1: 0, x2: 5, y2: 5 };
    service.poses['limo1'] = {
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 10, y: 10, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot;
    expect(service.isRobotOutsideGeofence('limo1')).toBeTrue();
    service.poses['limo1'] = {
      robot_id: 'limo1',
      name: 'limo1',
      state: 'waiting',
      battery_level: 1,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 2, y: 2, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    } as WsRobot;
    expect(service.isRobotOutsideGeofence('limo1')).toBeFalse();
  });

  it('selectRobot and selectRobotOnly update selected robot', () => {
    spyOn(service, 'draw');
    service.selectRobot('limo1');
    expect(service.currentSelectedRobot).toBe('limo1');
    service.selectRobot('limo1');
    expect(service.currentSelectedRobot).toBeNull();

    service.selectRobotOnly('limo2');
    expect(service.currentSelectedRobot).toBe('limo2');
    service.selectRobotOnly('limo2');
    expect(service.currentSelectedRobot).toBe('limo2');
  });
});
