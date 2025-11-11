import { Timestamp } from "rxjs";

export enum RobotState {
  Waiting = 'waiting',
  InMission = 'in_mission',
  Stopped = 'stopped',
  Identification = 'identification',
  InAction = 'in_action'
}

export interface Robot {
  // Note: WS payloads send string ids (e.g., "limo1", "limo2")
  robot_id: string;
  state: RobotState;
}