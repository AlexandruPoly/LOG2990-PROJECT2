export enum RobotState {
  Waiting = 'waiting',
  InMission = 'in_mission',
  Stopped = 'stopped',
  Identification = 'identification',
  InAction = 'in_action',
}

export interface Robot {
  robot_id: string;
  state: RobotState;
  battery_voltage?: number | null;
}
