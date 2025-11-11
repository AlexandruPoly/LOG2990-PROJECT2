import type { components } from '../../types/api';
import { LogMessage } from './log.model';
import type { Robot } from './robot.model';

// API type from OpenAPI (server): components["schemas"]["MissionSchema"]
export type ApiMission = components['schemas']['MissionSchema'];

// UI Mission type used in the app (richer than API):
export interface Mission {
  id: number;
  start_time?: string | null;
  end_time?: string | null;
  distance?: number | null;
  is_simulation?: boolean | null;
  // parsed robots list for UI (API provides a CSV string)
  robots: Robot[];
  // optional extra fields used by UI demos
  time?: Date;
  duration?: number;
  logs?: LogMessage[];
}
