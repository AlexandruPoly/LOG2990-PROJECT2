import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError, Subject } from 'rxjs';
import { ControlBarComponent } from '@app/map-page/control-bar/control-bar';
import { Requests } from '@app/services/requests/requests.service';
import { RobotsService } from '@app/services/robots/robots';
import { RobotState, Robot } from '@app/models/robot.model';

describe('ControlBar', () => {
  let component: ControlBarComponent;
  let fixture: ComponentFixture<ControlBarComponent>;
  let requestsSpy: jasmine.SpyObj<Requests>;
  let robotsSubject: Subject<Robot>;

  let robotsServiceMock: { connect: () => Subject<Robot>; robots: Robot[] };

  beforeEach(async () => {
    requestsSpy = jasmine.createSpyObj<Requests>('Requests', ['post']);
    robotsSubject = new Subject<Robot>();
    robotsServiceMock = {
      robots: [],
      connect: () => robotsSubject,
    } as { robots: Robot[]; connect: () => Subject<Robot> };

    await TestBed.configureTestingModule({
      imports: [ControlBarComponent],
      providers: [
        { provide: Requests, useValue: requestsSpy },
        { provide: RobotsService, useValue: robotsServiceMock },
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
    requestsSpy.post.and.returnValue(of({} as Requests));
    expect(component.isRunning).toBeFalse();

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
    expect(requestsSpy.post).toHaveBeenCalledWith('robots/start', { robot_ids: ['all'] });

    component.toggleStartFinishMission();
    expect(component.isRunning).toBeFalse();
    expect(requestsSpy.post).toHaveBeenCalledWith('robots/stop', { robot_ids: ['all'] });
  });

  it('stop mission error keeps isRunning true (branch reaffirmation)', () => {
    
    requestsSpy.post.and.returnValues(of({}), throwError(() => new Error('stop fail')));
    component.toggleStartFinishMission(); 
    expect(component.isRunning).toBeTrue();
    component.toggleStartFinishMission(); 
    expect(component.isRunning).toBeTrue(); 
  });

  it('should revert isRunning on API error when starting', () => {
    requestsSpy.post.and.returnValue(throwError(() => new Error('nope')));
    component.isRunning = false;
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeFalse();
  });

  it('should cover stop mission error path', () => {
    
    requestsSpy.post.and.returnValues(of({}), throwError(() => new Error('finish fail')));
    
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue();
    
    component.toggleStartFinishMission();
    expect(component.isRunning).toBeTrue(); 
    expect(requestsSpy.post.calls.count()).toBe(2);
  });

  it('identify_1 should call API', () => {
    requestsSpy.post.and.returnValue(of({}));
    component.identify_1();
    expect(requestsSpy.post).toHaveBeenCalled();
  });

  it('identify_2 should call API', () => {
    requestsSpy.post.and.returnValue(of({}));
    component.identify_2();
    expect(requestsSpy.post).toHaveBeenCalled();
  });

  it('identify_2 logs error without changing isRunning on failure', () => {
    component.isRunning = true;
    spyOn(console, 'error');
    requestsSpy.post.and.returnValue(throwError(() => new Error('identify2 fail')));
    component.identify_2();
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

  it('identify_1 logs error without changing isRunning on failure', () => {
    component.isRunning = true;
    spyOn(console, 'error');
    requestsSpy.post.and.returnValue(throwError(() => new Error('identify fail')));
    component.identify_1();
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
    requestsSpy.post.and.returnValue(of({}));
    const initial = component.isRunning; 
    component.toggleStartFinishMission(); 
    component.toggleStartFinishMission(); 
    expect(component.isRunning).toBe(initial);
  });
});
