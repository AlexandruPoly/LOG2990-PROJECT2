import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapPageComponent } from './map-page';
import { Subject } from 'rxjs';
import { LogsSocketService } from '@app/services/websocket/logs-socket.service';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';
import { PresenceSocketService } from '@app/services/websocket/presence-socket.service';
import type { LogMessage } from '@app/models/log.model';
import type { Robot } from '@app/models/robot.model';
import { RobotState } from '@app/models/robot.model';
import { provideRouter } from '@angular/router';
import { Requests } from '@app/services/requests/requests.service';
import { provideHttpClient } from '@angular/common/http';
import type { WsMapUpdate } from 'types/websocket';

describe('MapPageComponent', () => {
  let component: MapPageComponent;
  let fixture: ComponentFixture<MapPageComponent>;
  let logs$: Subject<LogMessage>;
  let robots$: Subject<Robot>;
  let maps$: Subject<WsMapUpdate>;
  let presence$: Subject<boolean>;

  beforeEach(async () => {
    logs$ = new Subject<LogMessage>();
    robots$ = new Subject<Robot>();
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
    robots$.next({ robot_id: 'limo1', state: RobotState.Waiting });
    robots$.next({ robot_id: 'limo2', state: RobotState.InAction });
    expect(component.robots[0].robot_id).toBe('limo1');
    expect(component.robots[1].robot_id).toBe('limo2');
  });

  it('pushes logs into logs array', () => {
    expect(component.logs.length).toBe(0);

    logs$.next({ level: 'info', message: 'hello', timestamp: Date.now() } as unknown as LogMessage);
    expect(component.logs.length).toBe(1);
  });

  it('updates isPrimary from presence stream', () => {
    expect(component.isPrimary).toBeFalse();
    presence$.next(true);
    expect(component.isPrimary).toBeTrue();
    presence$.next(false);
    expect(component.isPrimary).toBeFalse();
  });

  it('calls renderMap for limo1 map data', () => {
    const spy = spyOn(component, 'renderMap').and.callThrough();

    const canvas = document.createElement('canvas');
    canvas.id = 'mapCanvasLimo1';
    document.body.appendChild(canvas);
    maps$.next({
      robot: 'limo1',
      width: 2,
      height: 2,
      data: [
        [0, 255],
        [128, 64],
      ],
    } as unknown as WsMapUpdate);
    expect(spy).toHaveBeenCalled();
  });

  it('does not call renderMap for non-limo1 maps', () => {
    const spy = spyOn(component, 'renderMap');
    maps$.next({
      robot: 'limo2',
      width: 2,
      height: 2,
      data: [
        [0, 255],
        [128, 64],
      ],
    } as unknown as WsMapUpdate);
    expect(spy).not.toHaveBeenCalled();
  });

  it('renderMap returns early when canvas or context missing', () => {
    const spy = spyOn(component as MapPageComponent, 'renderMap').and.callThrough();

    component.renderMap(
      { robot: 'limo1', width: 1, height: 1, data: [[0]] } as unknown as WsMapUpdate,
      'missingId',
    );
    expect(spy).toHaveBeenCalled();

    const canvas = document.createElement('canvas');
    canvas.id = 'mapCanvasNoCtx';
    (canvas as HTMLCanvasElement & { getContext: () => null }).getContext = () => null;
    document.body.appendChild(canvas);
    component.renderMap(
      { robot: 'limo1', width: 1, height: 1, data: [[0]] } as unknown as WsMapUpdate,
      'mapCanvasNoCtx',
    );
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('renderMap returns early on non-numeric dimensions or missing data', () => {
    const spy = spyOn(component, 'renderMap').and.callThrough();
    const canvas = document.createElement('canvas');
    canvas.id = 'mapCanvasLimo1Bad';
    document.body.appendChild(canvas);

    component.renderMap(
      {
        robot: 'limo1',
        width: 'x' as unknown as number,
        height: 2,
        data: [
          [0, 0],
          [0, 0],
        ],
      } as unknown as WsMapUpdate,
      'mapCanvasLimo1Bad',
    );

    component.renderMap(
      {
        robot: 'limo1',
        width: 2,
        height: 2,
        data: null as unknown as number[][],
      } as unknown as WsMapUpdate,
      'mapCanvasLimo1Bad',
    );
    expect(spy.calls.count()).toBe(2);
  });

  it('renderMap processes proper data matrix', () => {
    const canvas = document.createElement('canvas');
    canvas.id = 'mapCanvasLimo1Good';
    document.body.appendChild(canvas);
    const ctxSpy = spyOn(canvas, 'getContext').and.callThrough();
    component.renderMap(
      {
        robot: 'limo1',
        width: 2,
        height: 2,
        data: [
          [10, 20],
          [30, 40],
        ],
      } as unknown as WsMapUpdate,
      'mapCanvasLimo1Good',
    );
    expect(ctxSpy).toHaveBeenCalledWith('2d');
  });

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

  it('does not update after ngOnDestroy (robots/logs)', () => {
    component.ngOnDestroy();
    const prevLogs = component.logs.length;
    const prevRobots = component.robots.slice();
    logs$.next({
      level: 'warn',
      message: 'after destroy',
      timestamp: Date.now(),
    } as unknown as LogMessage);
    robots$.next({ robot_id: 'limo1', state: RobotState.InAction });
    expect(component.logs.length).toBe(prevLogs);
    expect(component.robots).toEqual(prevRobots);
  });

  it('after ngOnDestroy, presence and maps emissions have no effect', () => {
    const spy = spyOn(component, 'renderMap');
    component.ngOnDestroy();
    const prevPrimary = component.isPrimary;
    presence$.next(!prevPrimary);
    maps$.next({ robot: 'limo1', width: 1, height: 1, data: [[0]] } as unknown as WsMapUpdate);
    expect(component.isPrimary).toBe(prevPrimary);
    expect(spy).not.toHaveBeenCalled();
  });
});
