import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MissionsService } from '@app/services/missions/missions';
import { MatIconModule } from '@angular/material/icon';
import { LogViewerComponent } from '../log-viewer/log-viewer';
import { Mission } from '@app/models/mission.model';

@Component({
  selector: 'app-history-page',
  standalone: true,
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss',
  imports: [RouterModule, MatIconModule, LogViewerComponent],
})
export class HistoryPageComponent {
  selectedMission?: Mission;

  constructor(private missionsService: MissionsService) {
    this.missionsService.loadMissions();
  }

  openLogs(mission: Mission) {
    this.selectedMission = mission;
    this.missionsService.getMissionLogs(mission.id);
  }

  closeLogs() {
    this.selectedMission = undefined;
  }

  get missions() {
    return this.missionsService.missions;
  }
}
