import type { components } from '../../types/api';
import { WsLogMessage } from 'types/websocket';
import type { Robot } from './robot.model';

export type ApiMission = components['schemas']['MissionSchema'];
// Extended mission from /missions/with_map endpoint (will be present after OpenAPI regeneration)
export type ApiMissionWithMap = ApiMission & {
  latest_map?: components['schemas']['MapSchema'] | null;
};

export interface Mission {
  id: number;
  start_time?: string | null;
  end_time?: string | null;
  distance?: number | null;
  is_simulation?: boolean | null;

  // Latest map returned by backend (raw schema)
  latest_map?: components['schemas']['MapSchema'] | null;
  // Generated preview data URL (cached)
  latest_map_preview_url?: string;

  // All maps associated to the mission (chronological order)
  maps?: components['schemas']['MapSchema'][];
  // Currently selected map index inside the maps array
  selectedMapIndex?: number;

  robots: Robot[];

  time?: Date;
  duration?: number;
  logs?: WsLogMessage[];
}
