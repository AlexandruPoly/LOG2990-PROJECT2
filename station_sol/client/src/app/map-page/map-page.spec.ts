import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapPageComponent } from './map-page';
import { Subject } from 'rxjs';
import { LogsSocketService } from '@app/services/websocket/logs-socket.service';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { PresenceSocketService } from '@app/services/websocket/presence-socket.service';
import type { WsLogMessage, WsRobot } from 'types/websocket';
import { RobotState } from '@app/models/robot.model';
import { provideRouter } from '@angular/router';
import { Requests } from '@app/services/requests/requests.service';
import { provideHttpClient } from '@angular/common/http';
import type { WsMapUpdate } from 'types/websocket';

describe('MapPageComponent', () => {
  let component: MapPageComponent;
  let fixture: ComponentFixture<MapPageComponent>;
  let logs$: Subject<WsLogMessage>;
  let robots$: Subject<WsRobot>;
  let maps$: Subject<WsMapUpdate>;
  let presence$: Subject<boolean>;

  beforeEach(async () => {
    logs$ = new Subject<WsLogMessage>();
    robots$ = new Subject<WsRobot>();
    maps$ = new Subject<WsMapUpdate>();
    presence$ = new Subject<boolean>();

    const logsSocketSvc = { connect: () => logs$.asObservable() };
    const robotsSocketSvc = { connect: () => robots$.asObservable() };
    const mapsSocketSvc = { connect: () => maps$.asObservable() };
    const presenceSocketSvc = { connect: () => presence$.asObservable() };

    await TestBed.configureTestingModule({
      imports: [MapPageComponent],
      providers: [
        { provide: LogsSocketService, useValue: logsSocketSvc },
        { provide: RobotsSocketService, useValue: robotsSocketSvc },
        { provide: MapsSocketService, useValue: mapsSocketSvc },
        { provide: PresenceSocketService, useValue: presenceSocketSvc },
        {
          provide: Requests,
          useValue: {
            get: () => new Subject(),
            post: () => new Subject(),
            put: () => new Subject(),
            delete: () => new Subject(),
          },
        },
        provideRouter([]),
        provideHttpClient(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MapPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update robots array by id', () => {
    robots$.next({
      robot_id: 'limo1',
      name: 'limo1',
      state: RobotState.Waiting,
      battery_level: 100,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 0, y: 0, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    });
    robots$.next({
      robot_id: 'limo2',
      name: 'limo2',
      state: RobotState.InMission,
      battery_level: 100,
      distance_traveled: 0,
      mission_id: null,
      pose: { x: 0, y: 0, yaw: 0 },
      start_pose: { x: 0, y: 0, yaw: 0 },
      trajectory: [],
    });
    expect(component.robots()[0].robot_id).toBe('limo1');
    expect(component.robots()[1].robot_id).toBe('limo2');
  });

  it('pushes logs into logs array', () => {
    expect(component.logs.length).toBe(0);

    logs$.next({
      level: 'info',
      message: 'hello',
      timestamp: Date.now(),
    } as unknown as WsLogMessage);
    expect(component.logs.length).toBe(1);
  });

  // it('updates isPrimary from presence stream', () => {
  //   // Initial value is true (changed from false)
  //   expect(component.isPrimary).toBeTrue();

  //   // When presence stream emits true, isPrimary should stay true
  //   presence$.next(true);
  //   expect(component.isPrimary).toBeTrue();

  //   // When presence stream emits false, isPrimary should become false
  //   presence$.next(false);
  //   expect(component.isPrimary).toBeFalse();

  //   // When presence stream emits true again, isPrimary should become true
  //   presence$.next(true);
  //   expect(component.isPrimary).toBeTrue();
  // });

  it('onHideableToggle adjusts x based on direction', () => {
    interface FakeMoveable {
      width: number;
      x: (() => number) & { set: (v: number) => void };
    }
    const fakeMoveable: FakeMoveable = {
      width: 100,
      x: (() => {
        let value = 200;
        const f = (() => value) as (() => number) & { set: (v: number) => void };
        f.set = (v: number) => (value = v);
        return f;
      })(),
    };
    component.onHideableToggle(
      'left',
      fakeMoveable as unknown as import('./moveable/moveable').MoveableComponent,
    );
    expect(fakeMoveable.x()).toBe(200 - 80);
    component.onHideableToggle(
      'right',
      fakeMoveable as unknown as import('./moveable/moveable').MoveableComponent,
    );
    expect(fakeMoveable.x()).toBe(200 - 80 + 80);
    component.onHideableToggle(
      'reset',
      fakeMoveable as unknown as import('./moveable/moveable').MoveableComponent,
    );
    expect(fakeMoveable.x()).toBe(5);
  });
  /*
    it('does not update after ngOnDestroy (robots/logs)', () => {
      component.ngOnDestroy();
      const prevLogs = component.logs.length;
      const prevRobots = component.robots.slice();
      logs$.next({
        level: 'warn',
        message: 'after destroy',
        timestamp: Date.now(),
      } as unknown as WsLogMessage);
      robots$.next({
        robot_id: 'limo1',
        name: 'limo1',
        state: RobotState.InAction,
        battery_level: 100,
        distance_traveled: 0,
        mission_id: null,
        pose: { x: 0, y: 0, yaw: 0 },
        trajectory: [],
      });
      expect(component.logs.length).toBe(prevLogs);
      expect(component.robots).toEqual(prevRobots);
    });*/

  it('after ngOnDestroy, presence emissions have no effect', () => {
    component.ngOnDestroy();
    const prevPrimary = component.isPrimary;
    presence$.next(!prevPrimary);
    expect(component.isPrimary).toBe(prevPrimary);
  });
});
