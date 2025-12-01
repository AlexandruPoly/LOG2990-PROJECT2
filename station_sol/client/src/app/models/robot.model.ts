export enum RobotState {
  Waiting = 'waiting',
  InMission = 'in_mission',
  Stopped = 'stopped',
  Identification = 'identification',
  InAction = 'in_action',
}

/* Voir à changer ou potentiellement fusionner avec WsRobotStatus */
export interface Robot {
  robot_id: string;
  state: RobotState;
  battery_voltage?: number | null;
}
