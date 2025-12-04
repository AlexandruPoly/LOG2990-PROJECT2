import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TrajectoryService } from './trajectory.service';
import { RobotApiService } from '../api/robot-api.service';

describe('TrajectoryService', () => {
  let service: TrajectoryService;
  const robotApiSpy = {
    sendTrajectory: jasmine.createSpy('sendTrajectory').and.returnValue(of({})),
    returnToBase: jasmine.createSpy('returnToBase').and.returnValue(of({})),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: RobotApiService, useValue: robotApiSpy }, TrajectoryService],
    });
    service = TestBed.inject(TrajectoryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('addWaypoint and clearWaypoints work', (done) => {
    service.addWaypoint(1, 2, 0);
    expect(service.currentWaypoints.length).toBe(1);
    service.clearWaypoints();
    expect(service.currentWaypoints.length).toBe(0);
    done();
  });

  it('sendTrajectory should call robotApi when configured', (done) => {
    service.setSelectedRobot('limo1');
    service.addWaypoint(1, 1, 0);
    service.sendTrajectory().subscribe(() => {
      expect(robotApiSpy.sendTrajectory).toHaveBeenCalled();
      done();
    });
  });
});
