/*
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { ControlBarComponent } from '@app/map-page/control-bar/control-bar';
import { RobotControlService } from '@app/services/robot-control/robot-control.service';
import { RobotsService } from '@app/services/robots/robots';
import { TrajectoryService } from '@app/services/state/trajectory.service';
import { MapManagerService } from '@app/services/map-manager/map-manager';
import { RobotState, Robot } from '@app/models/robot.model';

describe('ControlBar', () => {
  let component: ControlBarComponent;
  let fixture: ComponentFixture<ControlBarComponent>;
  let robotControlServiceSpy: jasmine.SpyObj<RobotControlService>;
  let trajectoryServiceSpy: jasmine.SpyObj<TrajectoryService>;
  let mapManagerServiceSpy: jasmine.SpyObj<MapManagerService>;
  let robotsSubject: Subject<Robot>;

  let robotsServiceMock: { connect: () => Subject<Robot>; robots: Robot[] };

  beforeEach(async () => {
    robotControlServiceSpy = jasmine.createSpyObj<RobotControlService>('RobotControlService', [
      'startAll',
      'stopAll',
      'identify',
    ]);
    trajectoryServiceSpy = jasmine.createSpyObj<TrajectoryService>('TrajectoryService', [
      'sendTrajectory',
      'returnToBase',
    ]);
    mapManagerServiceSpy = jasmine.createSpyObj<MapManagerService>(
      'MapManagerService',
      ['clearWaypoints'],
      {
        trajectoryWaypoints: [],
      },
    );
    robotsSubject = new Subject<Robot>();
    robotsServiceMock = {
      robots: [],
      connect: () => robotsSubject,
    } as { robots: Robot[]; connect: () => Subject<Robot> };

    await TestBed.configureTestingModule({
      imports: [ControlBarComponent],
      providers: [
        { provide: RobotControlService, useValue: robotControlServiceSpy },
        { provide: RobotsService, useValue: robotsServiceMock },
        { provide: TrajectoryService, useValue: trajectoryServiceSpy },
        { provide: MapManagerService, useValue: mapManagerServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ControlBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggleStartFinishMission should start then stop and call API', () => {
    robotControlServiceSpy.startAll.and.returnValue(
      of({ status: 'success', robot_ids: ['all'], message: '' }),
    );
    robotControlServiceSpy.stopAll.and.returnValue(
      of({ status: 'success', robot_ids: ['all'], message: '' }),
    );
    expect(component.isRunning).toBeFalse();

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
    expect(robotControlServiceSpy.startAll).toHaveBeenCalled();

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeFalse();
    expect(robotControlServiceSpy.stopAll).toHaveBeenCalled();
  });

  it('stop mission error keeps isRunning true (branch reaffirmation)', () => {
    robotControlServiceSpy.startAll.and.returnValue(
      of({ status: 'success', robot_ids: ['all'], message: '' }),
    );
    robotControlServiceSpy.stopAll.and.returnValue(throwError(() => new Error('stop fail')));
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
  });

  it('should revert isRunning on API error when starting', () => {
    robotControlServiceSpy.startAll.and.returnValue(throwError(() => new Error('nope')));
    component.isRunning = false;
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeFalse();
  });

  it('should cover stop mission error path', () => {
    robotControlServiceSpy.startAll.and.returnValue(
      of({ status: 'success', robot_ids: ['all'], message: '' }),
    );
    robotControlServiceSpy.stopAll.and.returnValue(throwError(() => new Error('finish fail')));

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
    expect(robotControlServiceSpy.startAll).toHaveBeenCalledTimes(1);
    expect(robotControlServiceSpy.stopAll).toHaveBeenCalledTimes(1);
  });

  it('identify(limo1) should call API', () => {
    robotControlServiceSpy.identify.and.returnValue(
      of({ status: 'success', robot_ids: ['limo1'], message: '' }),
    );
    component.identify('limo1');
    expect(robotControlServiceSpy.identify).toHaveBeenCalledWith(['limo1']);
  });

  it('identify(limo2) should call API', () => {
    robotControlServiceSpy.identify.and.returnValue(
      of({ status: 'success', robot_ids: ['limo2'], message: '' }),
    );
    component.identify('limo2');
    expect(robotControlServiceSpy.identify).toHaveBeenCalledWith(['limo2']);
  });

  it('identify(limo2) logs error without changing isRunning on failure', () => {
    component.isRunning = true;
    spyOn(console, 'error');
    robotControlServiceSpy.identify.and.returnValue(throwError(() => new Error('identify2 fail')));
    component.identify('limo2');
    expect(console.error).toHaveBeenCalled();
    expect(component.isRunning).toBeTrue();
  });

  it('robot stream error logs and leaves isRunning unchanged', () => {
    component.isRunning = true;
    const errSpy = spyOn(console, 'error');

    robotsSubject.error(new Error('ws robot error'));
    expect(errSpy).toHaveBeenCalled();
    expect(component.isRunning).toBeTrue();
  });

  it('identify(limo1) logs error without changing isRunning on failure', () => {
    component.isRunning = true;
    spyOn(console, 'error');
    robotControlServiceSpy.identify.and.returnValue(throwError(() => new Error('identify fail')));
    component.identify('limo1');
    expect(console.error).toHaveBeenCalled();
    expect(component.isRunning).toBeTrue();
  });

  it('sets isRunning false when all robots become Waiting', () => {
    component.isRunning = true;

    robotsServiceMock.robots = [
      { robot_id: 'limo1', state: RobotState.InMission },
      { robot_id: 'limo2', state: RobotState.InAction },
    ];

    const robotsSubjectLocal = robotsSubject;

    robotsServiceMock.robots[0].state = RobotState.Waiting;
    robotsSubjectLocal.next(robotsServiceMock.robots[0]);
    expect(component.isRunning).toBeTrue();
    robotsServiceMock.robots[1].state = RobotState.Waiting;
    robotsSubjectLocal.next(robotsServiceMock.robots[1]);
    expect(component.isRunning).toBeFalse();
  });

  it('double rapid toggle returns to initial state correctly', () => {
    robotControlServiceSpy.startAll.and.returnValue(
      of({ status: 'success', robot_ids: ['all'], message: '' }),
    );
    robotControlServiceSpy.stopAll.and.returnValue(
      of({ status: 'success', robot_ids: ['all'], message: '' }),
    );
    const initial = component.isRunning;
    component.toggleStartFinishMission();
    component.toggleStartFinishMission();
    expect(component.isRunning).toBe(initial);
  });
});
*/
