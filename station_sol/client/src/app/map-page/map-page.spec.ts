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

describe('MapPageComponent', () => {
  let component: MapPageComponent;
  let fixture: ComponentFixture<MapPageComponent>;
  let logs$: Subject<LogMessage>;
  let robots$: Subject<Robot>;

  beforeEach(async () => {
    logs$ = new Subject<LogMessage>();
    robots$ = new Subject<Robot>();

    const logsSocketSvc = { connect: () => logs$.asObservable() };
    const robotsSocketSvc = { connect: () => robots$.asObservable() };
    const mapsSocketSvc = { connect: () => new Subject().asObservable() };
    const presenceSocketSvc = { connect: () => new Subject<boolean>().asObservable() };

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

  it('should append logs and keep max 20', () => {
    for (let i = 0; i < 22; i++) {
      logs$.next({ timestamp: String(i), level: 'info', node: 'n', message: 'm' + i });
    }
    expect(component.logs.length).toBe(20);
    expect(component.logs[0].timestamp).toBe('2');
  });

  it('should update robots array by id', () => {
    robots$.next({ robot_id: 'limo1', state: RobotState.Waiting });
    robots$.next({ robot_id: 'limo2', state: RobotState.InAction });
    expect(component.robots[0].robot_id).toBe('limo1');
    expect(component.robots[1].robot_id).toBe('limo2');
  });
});
