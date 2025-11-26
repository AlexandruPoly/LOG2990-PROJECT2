import { Injectable } from '@angular/core';
import { Mission, ApiMission } from '@app/models/mission.model';
import { Robot, RobotState } from '@app/models/robot.model';
import { Requests } from '../requests/requests.service';
import { LogMessage } from '@app/models/log.model';
import type { components } from '../../../types/api';
import { Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class MissionsService {
  constructor(private requests: Requests) {}

  private missionList: Mission[] = [];

  getRandomMission(): Mission {
    const randomIndex = Math.floor(Math.random() * this.missionList.length);
    return this.missionList[randomIndex];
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

  private inferRobotsFromLogs(logs: LogMessage[] | undefined): Robot[] {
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

  loadMissions(): void {

    this.requests.get<ApiMission[]>('missions').subscribe({
      next: (response) => {
        console.log('Missions retrieved:', response);
        this.missionList = (response || [])
          .filter((m): m is ApiMission =>
            typeof m.id === 'number' &&
            ('robot_ids' in m || 'robots' in m)
          )
          .map((m) => {
            let robotIdsRaw: string = '';
            if ('robot_ids' in m && typeof m.robot_ids === 'string') {
              robotIdsRaw = m.robot_ids;
            } else if ('robots' in m && typeof m.robots === 'string') {
              robotIdsRaw = m.robots;
            }
            const robots = this.parseRobotsFromApi(robotIdsRaw);
            const mission: Mission = {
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
          this.requests
                .get<components['schemas']['MapSchema'][]>(`maps?mission_id=${mission.id}&limit=1`)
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

  getMissionLogs(missionId: number): LogMessage[] {
    const mission = this.missionList.find((m) => m.id === missionId);
    this.requests.get<LogMessage[]>(`logs/${missionId}`).subscribe({
      next: (logs) => {
        console.log(`Logs for mission ${missionId} retrieved:`, logs);
        if (mission) {
          mission.logs = logs;
          if (!mission.robots.length) {
            const inferred = this.inferRobotsFromLogs(logs);
            if (inferred.length) {
              mission.robots = inferred;
            }
          }
        }
      },
      error: (error) => {
        console.error(`Error getting logs for mission ${missionId}:`, error);
      },
    });
    return mission?.logs ?? [];
  }

  get missions(): Mission[] {
    return this.missionList;
  }

  addMission(mission: Mission): void {
    this.missionList.push(mission);
  }

  removeMission(missionId: number): void {
    this.missionList = this.missionList.filter((mission) => mission.id !== missionId);
  }

  updateMission(updatedMission: Mission): void {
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
    return this.requests
      .get<components['schemas']['MapSchema'][]>(`maps?mission_id=${missionId}`)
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
