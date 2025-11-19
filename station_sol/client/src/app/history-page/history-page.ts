import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MissionsService } from '@app/services/missions/missions';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { LogViewerComponent } from '../log-viewer/log-viewer';
import { Mission } from '@app/models/mission.model';

@Component({
  selector: 'app-history-page',
  standalone: true,
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss',
  imports: [RouterModule, CommonModule, MatIconModule, MatButtonModule, LogViewerComponent],
})
export class HistoryPageComponent {
  selectedMission?: Mission;
  sortColumn: 'id' | 'start_time' | 'duration' | 'distance' = 'id';
  sortAscending = true;

  constructor(private missionsService: MissionsService) {
    this.missionsService.loadMissions();
  }

  refreshMissions() {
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

  get sortedMissions(): Mission[] {
    const data = [...this.missions];
    data.sort((a, b) => {
      const dir = this.sortAscending ? 1 : -1;
      switch (this.sortColumn) {
        case 'id':
          return (a.id - b.id) * dir;
        case 'start_time': {
          const at = a.start_time ? new Date(a.start_time).getTime() : 0;
          const bt = b.start_time ? new Date(b.start_time).getTime() : 0;
          return (at - bt) * dir;
        }
        case 'duration': {
          const ad = this.getDurationMs(a);
          const bd = this.getDurationMs(b);
          return (ad - bd) * dir;
        }
        case 'distance': {
          const ad = a.distance ?? 0;
          const bd = b.distance ?? 0;
          return (ad - bd) * dir;
        }
        default:
          return 0;
      }
    });
    return data;
  }

  changeSort(column: 'id' | 'start_time' | 'duration' | 'distance') {
    if (this.sortColumn === column) {
      this.sortAscending = !this.sortAscending;
    } else {
      this.sortColumn = column;
      this.sortAscending = true;
    }
  }

  formatStart(m: Mission): string {
    if (!m.start_time) return '';
    const d = new Date(m.start_time);
    // Format like 11 nov 2025 13:15 (lowercase month)
    const day = String(d.getDate()).padStart(2, '0');
    const month = d.toLocaleString('fr-FR', { month: 'short' }).replace('.', '');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} ${hours}:${minutes}`;
  }

  getDurationMs(m: Mission): number {
    // Prefer explicit start/end when both exist
    const hasStart = !!m.start_time;
    const hasEnd = !!m.end_time;
    if (hasStart && hasEnd) {
      const start = new Date(m.start_time as string).getTime();
      const end = new Date(m.end_time as string).getTime();
      if (!isNaN(start) && !isNaN(end) && end >= start) return end - start;
    }

    // Fallback: infer from logs if available
    const logs = m.logs ?? [];
    if (logs.length > 1) {
      const sorted = [...logs].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      );
      const first = new Date(sorted[0].timestamp).getTime();
      const last = new Date(sorted[sorted.length - 1].timestamp).getTime();
      if (!isNaN(first) && !isNaN(last) && last >= first) return last - first;
    }

    // Unknown duration
    return 0;
  }

  formatDuration(m: Mission): string {
    const ms = this.getDurationMs(m);
    if (ms <= 0) return '—';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const h = String(hours).padStart(2, '0');
    const min = String(minutes).padStart(2, '0');
    const sec = String(seconds).padStart(2, '0');
    return `${h}:${min}:${sec}`;
  }
}
