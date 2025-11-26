import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MissionsApiService } from '../api/missions-api.service';
import { Mission as ApiMission, Log as ApiLog } from '@app/models/api-types'; 
import { RobotState } from '@app/models/robot.model';
import { WsLogMessage } from 'types/websocket'; // <--- Import your strict type

// Update interface to use WsLogMessage
export interface UiMission extends Omit<ApiMission, 'robot_ids'> {
  robots: { robot_id: string; state: RobotState }[];
  duration?: number;
  logs?: WsLogMessage[]; // <--- CHANGED: Now strictly typed for your component
}

@Injectable({
  providedIn: 'root',
})
export class Missions {
  private missionsSubject = new BehaviorSubject<UiMission[]>([]);
  public missions$ = this.missionsSubject.asObservable();

  constructor(private api: MissionsApiService) {
    this.loadMissions();
  }

  get currentMissions(): UiMission[] {
    return this.missionsSubject.value;
  }

  loadMissions(): void {
    this.api.getAll().subscribe({
      next: (rawMissions) => {
        const uiMissions = (rawMissions || []).map(m => this.transformMission(m));
        this.missionsSubject.next(uiMissions);
      },
      error: (err) => console.error('Failed to load missions', err)
    });
  }

  getMissionLogs(missionId: number): void {
    this.api.getLogs(missionId).subscribe({
      next: (apiLogs) => {
        // --- ADAPTER PATTERN ---
        // Convert API format (nullable) -> Component format (strict)
        const strictLogs: WsLogMessage[] = (apiLogs || []).map(log => ({
          timestamp: log.timestamp || '',   // Fallback for null
          level: log.level || 'INFO',       // Fallback for null
          node: log.node || 'Unknown',      // Fallback for null
          message: log.message || ''        // Fallback for null
        }));

        this.updateLocalMissionLogs(missionId, strictLogs);
      },
      error: (err) => console.error(`Error loading logs for ${missionId}`, err)
    });
  }

  // --- Helpers ---

  private updateLocalMissionLogs(missionId: number, logs: WsLogMessage[]) {
    const current = this.missionsSubject.value;
    const index = current.findIndex(m => m.id === missionId);
    
    if (index !== -1) {
      const updated = [...current];
      // TypeScript is now happy because logs is WsLogMessage[]
      updated[index] = { ...updated[index], logs: logs }; 
      this.missionsSubject.next(updated);
    }
  }

  private transformMission(raw: ApiMission): UiMission {
    const csv = raw.robot_ids || '';
    const robots = csv.split(',')
      .map(id => id.trim())
      .filter(id => id.length > 0)
      .map(id => ({ robot_id: id, state: RobotState.Waiting }));

    // --- Duration Logic ---
    let duration = 0;

    return { 
      ...raw, 
      robots, 
      logs: [], 
      duration: duration
    };
  }
}