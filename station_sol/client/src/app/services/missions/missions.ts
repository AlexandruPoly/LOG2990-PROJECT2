import { Injectable } from '@angular/core';
import { Mission, ApiMission } from '@app/models/mission.model';
import { Robot, RobotState } from '@app/models/robot.model';
import { Requests } from '../requests/requests.service';
import { LogMessage } from '@app/models/log.model';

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

  loadMissions(): void {
    this.requests.get<ApiMission[]>('missions').subscribe({
      next: (response) => {
        console.log('Missions retrieved:', response);

        this.missionList = (response || []).map((m) => {
          const csv = (m as Mission).robots ?? (m as Mission).robots;
          const robots: Robot[] = (csv ? String(csv).split(',') : [])
            .map((id) => id.trim())
            .filter((id) => id.length > 0)
            .map((id) => ({ robot_id: id, state: RobotState.Waiting }));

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

  ngOnInit() {
    this.loadMissions();
  }
}
