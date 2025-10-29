import { Timestamp } from "rxjs";

export interface Robot {
  robot_id: number;
  state: 'waiting' | 'in_action' | 'stopped';
}
