export enum RobotState {
  Waiting = 'waiting',
  Identifying = 'identifying',
  Trajectory = 'trajectory',
  P2P = 'p2p',
  InMission = 'in_mission',
  ReturningToBase = 'returning',
  Stopped = 'stopped',
  // Legacy states for backward compatibility
  Identification = 'identification',
  InAction = 'in_action',
}

/* Voir à changer ou potentiellement fusionner avec WsRobotStatus */
export interface Robot {
  robot_id: string;
  state: RobotState;
  battery_voltage?: number | null;
}
