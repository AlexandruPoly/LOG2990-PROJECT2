import { Timestamp } from "rxjs";

export interface Robot {
  robot_id: string;
  state: 'waiting' | 'in_action' | 'stopped';
}
