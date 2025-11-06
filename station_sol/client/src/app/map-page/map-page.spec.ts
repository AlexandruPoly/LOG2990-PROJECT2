import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapPage } from './map-page';
import { Subject } from 'rxjs';
import { LogsService } from '@app/services/logs/logs';
import { RobotsService } from '@app/services/robots/robots';
import type { LogMessage } from '@app/models/log.model';
import type { Robot } from '@app/models/robot.model';
import { provideRouter } from '@angular/router';
import { Requests } from '@app/services/requests/requests.service';
import { provideHttpClient } from '@angular/common/http';

describe('MapPage', () => {
  let component: MapPage;
  let fixture: ComponentFixture<MapPage>;
  let logs$: Subject<LogMessage>;
  let robots$: Subject<Robot>;

  beforeEach(async () => {
    logs$ = new Subject<LogMessage>();
    robots$ = new Subject<Robot>();

    const logsSvc = { connect: () => logs$.asObservable() } as Partial<LogsService>;
    const robotsSvc = { connect: () => robots$.asObservable(), robots: [] as Robot[] } as Partial<RobotsService> as RobotsService;

    await TestBed.configureTestingModule({
      imports: [MapPage],
      providers: [
        { provide: LogsService, useValue: logsSvc },
        { provide: RobotsService, useValue: robotsSvc },
        { provide: Requests, useValue: { get: () => new Subject(), post: () => new Subject(), put: () => new Subject(), delete: () => new Subject() } },
        provideRouter([]),
        provideHttpClient(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MapPage);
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
    robots$.next({ robot_id: 'limo1', state: 'waiting' });
    robots$.next({ robot_id: 'limo2', state: 'in_action' });
    expect(component.robots[0].robot_id).toBe('limo1');
    expect(component.robots[1].robot_id).toBe('limo2');
  });
});
