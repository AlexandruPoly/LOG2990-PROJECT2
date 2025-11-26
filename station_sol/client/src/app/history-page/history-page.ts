import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AsyncPipe, DatePipe } from '@angular/common'; // <--- Import AsyncPipe
import { MatIconModule } from '@angular/material/icon';
import { LogViewerComponent } from '../log-viewer/log-viewer';

// Import the new Service and the Type definition we created inside it
import { Missions, UiMission } from '@app/services/missions/missions';

@Component({
  selector: 'app-history-page',
  standalone: true,
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss',
  // Add AsyncPipe here so the template can use '| async'
  imports: [RouterModule, MatIconModule, LogViewerComponent, AsyncPipe, DatePipe], 
})
export class HistoryPageComponent {
  // Update type to UiMission (which has the correct structure for robots[])
  selectedMission?: UiMission;

  constructor(private missionsService: Missions) {
    // Service loads data in constructor, so this might be redundant, 
    // but safe to keep if you want to force a refresh on page visit.
    this.missionsService.loadMissions();
  }

  openLogs(mission: UiMission) {
    this.selectedMission = mission;
    this.missionsService.getMissionLogs(mission.id);
  }

  closeLogs() {
    this.selectedMission = undefined;
  }

  // This returns Observable<UiMission[]>
  get missions$() { 
    return this.missionsService.missions$;
  }
}