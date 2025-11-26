import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AsyncPipe, DatePipe, CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LogViewerComponent } from '../log-viewer/log-viewer';

import { MissionsService, UiMission } from '@app/services/missions/missions.service';

@Component({
  selector: 'app-history-page',
  standalone: true,
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss',
  imports: [CommonModule, RouterModule, MatIconModule, LogViewerComponent, AsyncPipe, DatePipe],
})
export class HistoryPageComponent {
  selectedMissionId?: number;

  constructor(private missionsService: MissionsService) {
    this.missionsService.loadMissions();
  }

  get selectedMission(): UiMission | undefined {
    return this.missionsService.currentMissions.find(
      (m: UiMission) => m.id === this.selectedMissionId,
    );
  }

  get missions$() {
    return this.missionsService.missions$;
  }

  openLogs(mission: UiMission) {
    this.selectedMissionId = mission.id;
    this.missionsService.getMissionLogs(mission.id);
  }

  closeLogs() {
    this.selectedMissionId = undefined;
  }
}
