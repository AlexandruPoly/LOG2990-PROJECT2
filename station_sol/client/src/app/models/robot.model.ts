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
