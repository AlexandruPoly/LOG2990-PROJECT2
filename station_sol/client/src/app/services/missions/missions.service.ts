import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MissionsApiService } from '../api/missions-api.service';
import { Mission as ApiMission, Map } from '@app/models/api-types';
import { Robot, RobotState } from '@app/models/robot.model';
import { WsLogMessage } from 'types/websocket';
import type { components } from '../../../types/api';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';

export interface UiMission extends Omit<ApiMission, 'robot_ids'> {
  robots: { robot_id: string; state: RobotState }[];
  duration?: number;
  logs?: WsLogMessage[];
  latest_map?: Map | null;
  latest_map_preview_url?: string;
  maps?: Map[];
  selectedMapIndex?: number;
}

@Injectable({
  providedIn: 'root',
})
export class MissionsService {
  private missionsSubject = new BehaviorSubject<UiMission[]>([]);
  public missions$ = this.missionsSubject.asObservable();
  private missionList: UiMission[] = [];

  constructor(private api: MissionsApiService) {
    this.loadMissions();
  }

  get currentMissions(): UiMission[] {
    return this.missionsSubject.value;
  }

  loadMissions(): void {
    this.api.getAll().subscribe({
      next: (response) => {
        console.log('Missions retrieved:', response);
        this.missionList = (response || [])
          .filter(
            (m): m is ApiMission => typeof m.id === 'number' && ('robot_ids' in m || 'robots' in m),
          )
          .map((m) => {
            let robotIdsRaw: string = '';
            if ('robot_ids' in m && typeof m.robot_ids === 'string') {
              robotIdsRaw = m.robot_ids;
            } else if ('robots' in m && typeof m.robots === 'string') {
              robotIdsRaw = m.robots;
            }
            const robots = this.parseRobotsFromApi(robotIdsRaw);
            const mission: UiMission = {
              id: m.id,
              start_time: m.start_time,
              end_time: m.end_time,
              distance: m.distance,
              is_simulation: m.is_simulation,
              robots,
            };
            return mission;
          });

        // Fetch latest map for each mission asynchronously (limit=1)
        this.missionList.forEach((mission) => {
          this.api.getMaps(mission.id)
            .subscribe({
              next: (maps) => {
                const latest = maps?.[0];
                if (latest) {
                  mission.latest_map = latest;
                }
              },
              error: (err) => console.error('Error fetching map for mission', mission.id, err),
            });
        });

        this.missionList
          .filter((m) => m.start_time && !m.end_time)
          .forEach((m) => this.getMissionLogs(m.id));
        console.log('Processed missions:', this.missionList);
      },
      error: (error) => {
        console.error('Error getting missions:', error);
      },
    });
  }

  getMissionLogs(missionId: number): void {
    this.api.getLogs(missionId).subscribe({
      next: (apiLogs) => {
        const strictLogs: WsLogMessage[] = (apiLogs || []).map((log) => ({
          timestamp: log.timestamp || '', // Fallback for null
          level: log.level || 'INFO', // Fallback for null
          node: log.node || 'Unknown', // Fallback for null
          message: log.message || '', // Fallback for null
        }));

        this.updateLocalMissionLogs(missionId, strictLogs);
      },
      error: (err) => console.error(`Error loading logs for ${missionId}`, err),
    });
  }

  // --- Helpers ---

  private updateLocalMissionLogs(missionId: number, logs: WsLogMessage[]) {
    const current = this.missionsSubject.value;
    const index = current.findIndex((m) => m.id === missionId);

    if (index !== -1) {
      const updated = [...current];
      updated[index] = { ...updated[index], logs: logs };
      this.missionsSubject.next(updated);
    }
  }

  private transformMission(raw: ApiMission): UiMission {
    const csv = raw.robot_ids || '';
    const robots = csv
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0)
      .map((id) => ({ robot_id: id, state: RobotState.Waiting }));

    return {
      ...raw,
      robots,
      logs: [],
      duration: 0,
    };
  }

  private parseRobotsFromApi(value: unknown): Robot[] {
    if (typeof value !== 'string') return [];
    const trimmed = value.trim();
    if (!trimmed || trimmed.toLowerCase() === 'all') return [];
    return trimmed
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id.length > 0)
      .map((id) => ({ robot_id: id, state: RobotState.Waiting }));
  }

  private inferRobotsFromLogs(logs: WsLogMessage[] | undefined): Robot[] {
    if (!logs?.length) return [];
    const isRobotId = (candidate: string) => /^limo\d+$/i.test(candidate);
    const ids = new Set<string>();
    logs.forEach((log) => {
      const node = (log.node ?? '').trim();
      if (node) {
        const candidate = node.split('.')[0];
        if (candidate && isRobotId(candidate)) {
          ids.add(candidate.toLowerCase());
        }
      }
      if (log.message) {
        const match = log.message.match(/\[(limo\d+)\]/i);
        if (match && match[1]) {
          ids.add(match[1].trim().toLowerCase());
        }
      }
    });
    return [...ids].map((id) => ({ robot_id: id, state: RobotState.Waiting }));
  }

  get missions(): UiMission[] {
    return this.missionList;
  }

  addMission(mission: UiMission): void {
    this.missionList.push(mission);
  }

  removeMission(missionId: number): void {
    this.missionList = this.missionList.filter((mission) => mission.id !== missionId);
  }

  updateMission(updatedMission: UiMission): void {
    const index = this.missionList.findIndex((mission) => mission.id === updatedMission.id);
    if (index !== -1) {
      this.missionList[index] = updatedMission;
    }
  }

  loadMissionMaps(missionId: number): Observable<components['schemas']['MapSchema'][]> {
    const mission = this.missionList.find((m) => m.id === missionId);
    if (!mission) return of([]);
    if (mission.maps?.length) {
      return of(mission.maps);
    }
    return this.api.getMaps(missionId, 10000)
      .pipe(
        map((maps) => (maps ?? []).sort((a, b) => (a?.id ?? 0) - (b?.id ?? 0))),
        tap((maps) => {
          mission.maps = maps;
          if (!mission.latest_map && maps.length) {
            mission.latest_map = maps[maps.length - 1];
          }
        }),
      );
  }

  ngOnInit() {
    this.loadMissions();
  }
}

