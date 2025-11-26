import type { components } from '../../types/api';
import { WsLogMessage } from 'types/websocket';
import type { Robot } from './robot.model';

export type ApiMission = components['schemas']['MissionSchema'];

export interface Mission {
  id: number;
  start_time?: string | null;
  end_time?: string | null;
  distance?: number | null;
  is_simulation?: boolean | null;

  robots: Robot[];

  time?: Date;
  duration?: number;
  logs?: WsLogMessage[];
}
