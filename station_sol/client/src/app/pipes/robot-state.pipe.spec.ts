import { RobotStatePipe } from './robot-state.pipe';
import { RobotState } from '@app/models/robot.model';

describe('RobotStatePipe', () => {
  let pipe: RobotStatePipe;
  beforeEach(() => {
    pipe = new RobotStatePipe();
  });

  it('translates Waiting', () => {
    expect(pipe.transform(RobotState.Waiting)).toBe('En attente');
  });

  it('translates InMission', () => {
    expect(pipe.transform(RobotState.InMission)).toBe('En mission');
  });

  it('passes through unknown string', () => {
    expect(pipe.transform('CUSTOM')).toBe('CUSTOM');
  });
});
