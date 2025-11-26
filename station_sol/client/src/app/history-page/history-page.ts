import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AsyncPipe, DatePipe, CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LogViewerComponent } from '../log-viewer/log-viewer';

import { Missions, UiMission } from '@app/services/missions/missions';

@Component({
  selector: 'app-history-page',
  standalone: true,
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss',
  // CommonModule is often needed for structural directives like *ngIf or @if in some setups
  imports: [CommonModule, RouterModule, MatIconModule, LogViewerComponent, AsyncPipe, DatePipe], 
})
export class HistoryPageComponent {
  // 1. We only store the ID now (Primitive type)
  selectedMissionId?: number;

  constructor(private missionsService: Missions) {
    // It's good practice to ensure data is fresh
    this.missionsService.loadMissions();
  }

  // 2. THIS IS THE MISSING PIECE
  // This "Computed Property" dynamically finds the mission object 
  // from the service's current state.
  get selectedMission(): UiMission | undefined {
    // We access the synchronous getter we added to the Service in the previous step
    return this.missionsService.currentMissions.find(m => m.id === this.selectedMissionId);
  }

  openLogs(mission: UiMission) {
    // 3. Set the ID
    this.selectedMissionId = mission.id;
    
    // 4. Trigger the fetch. 
    // When this finishes, the Service updates its BehaviorSubject.
    // The AsyncPipe in HTML triggers change detection.
    // The 'get selectedMission()' above runs again, finds the UPDATED object with logs, and shows it.
    this.missionsService.getMissionLogs(mission.id);
  }

  closeLogs() {
    this.selectedMissionId = undefined;
  }

  get missions$() { 
    return this.missionsService.missions$;
  }
}