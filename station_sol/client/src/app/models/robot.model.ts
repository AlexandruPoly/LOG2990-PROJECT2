import { Timestamp } from "rxjs";

export interface Robot {
  // Note: WS payloads send string ids (e.g., "limo1", "limo2")
  robot_id: string;
  state: 'waiting' | 'in_mission' | 'stopped' | 'identification' | 'in_action';
}