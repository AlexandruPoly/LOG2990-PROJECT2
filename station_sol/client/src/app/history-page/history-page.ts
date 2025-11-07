import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Missions } from '@app/services/missions/missions';
import { MatIconModule } from "@angular/material/icon";
import { LogViewerComponent } from '../log-viewer/log-viewer';
import { Mission } from '@app/models/mission.model';

@Component({
  selector: 'app-history-page',
  imports: [RouterModule, MatIconModule, LogViewerComponent],
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss'
})
  
export class HistoryPage {
  selectedMission?: Mission;

  openLogs(mission: Mission) {
    this.selectedMission = mission;
    this.missionsService.getMissionLogs(mission.id);
  }

  closeLogs() {
    this.selectedMission = undefined;
  }

  constructor(private missionsService: Missions) {
    this.missionsService.loadMissions();
  }

  get missions() {
    return this.missionsService.missions;
  }
}
