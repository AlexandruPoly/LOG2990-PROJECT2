import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { LogViewerComponent } from '../log-viewer/log-viewer';

import { MissionsService, UiMission } from '@app/services/missions/missions.service';

@Component({
  selector: 'app-history-page',
  standalone: true,
  templateUrl: './history-page.html',
  styleUrl: './history-page.scss',
  imports: [
    CommonModule,
    RouterModule,
    CommonModule,
    MatIconModule,
    MatButtonModule,
    LogViewerComponent,
  ],
})
export class HistoryPageComponent {


  selectedMission?: UiMission;
  sortColumn: 'id' | 'start_time' | 'duration' | 'distance' = 'id';
  sortAscending = true;
  mapLoading = false;
  mapError?: string;
  private mapPreviewCache: Record<string, string> = {};
  private mapFullCache: Record<string, string> = {};

  constructor(private missionsService: MissionsService) {
    this.missionsService.loadMissions();
  }

  get missions$() {
    return this.missionsService.missions$;
  }

  openLogs(mission: UiMission) {
    this.selectedMission = mission;
    this.missionsService.getMissionLogs(mission.id).subscribe({
      next: (logs) => {
        mission.logs = logs;
      },
    });
  }

  closeLogs() {
    this.selectedMission = undefined;
  }

  openMap(mission: UiMission) {
    this.selectedMission = mission;
    this.mapError = undefined;
    if (mission.maps?.length) {
      this.mapLoading = false;
      mission.selectedMapIndex ??= mission.maps.length - 1;
      return;
    }
    this.mapLoading = true;
    this.missionsService.loadMissionMaps(mission.id).subscribe({
      next: (maps) => {
        this.mapLoading = false;
        if (maps.length) {
          mission.selectedMapIndex ??= maps.length - 1;
        }
      },
      error: (error) => {
        this.mapLoading = false;
        this.mapError = 'Impossible de charger les cartes';
        console.error('Error fetching maps for mission', mission.id, error);
      },
    });
  }

  closeMap() {
    this.selectedMission = undefined;
    this.mapError = undefined;
    this.mapLoading = false;
  }

  get missions() {
    return this.missionsService.missions;
  }

  get sortedMissions(): UiMission[] {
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
          const ad = a.distance_traveled ?? 0;
          const bd = b.distance_traveled ?? 0;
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

  formatStart(m: UiMission): string {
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

  formatDistance(distance: number | null | undefined): string {
    if (distance == null) {
      return '—';
    }
    return distance.toFixed(2);
  }

  getDurationMs(m: UiMission): number {
    const hasStart = !!m.start_time;
    const hasEnd = !!m.end_time;
    if (hasStart && hasEnd) {
      const start = new Date(m.start_time as string).getTime();
      const end = new Date(m.end_time as string).getTime();
      if (!isNaN(start) && !isNaN(end) && end >= start) return end - start;
    }

    const logs = m.logs ?? [];
    if (logs.length > 1) {
      const sorted = [...logs].sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
      );
      const first = new Date(sorted[0].timestamp).getTime();
      const last = new Date(sorted[sorted.length - 1].timestamp).getTime();
      if (!isNaN(first) && !isNaN(last) && last >= first) return last - first;
    }

    return 0;
  }

  formatDuration(m: UiMission): string {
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

  getMapPreview(m: UiMission): string | null {
    if (!m.latest_map?.data) return null;
    if (m.latest_map_preview_url) return m.latest_map_preview_url;
    const url = this.renderMapImage(m.latest_map, m.id, 'thumb');
    if (url) {
      m.latest_map_preview_url = url;
    }
    return url;
  }

  getMapFull(m: UiMission): string | null {
    const currentMap = this.getCurrentMap(m);
    return this.renderMapImage(currentMap, m.id, 'full');
  }

  getSelectedMapPosition(mission: UiMission): number {
    const maps = mission.maps ?? [];
    if (!maps.length) return 1;
    return this.getSelectedMapIndex(mission) + 1;
  }

  canStepMap(mission: UiMission, direction: -1 | 1): boolean {
    const maps = mission.maps ?? [];
    if (!maps.length) return false;
    const idx = this.getSelectedMapIndex(mission);
    if (direction < 0) return idx > 0;
    return idx < maps.length - 1;
  }

  stepMap(mission: UiMission, direction: -1 | 1) {
    const maps = mission.maps ?? [];
    if (!maps.length) return;
    const next = this.getSelectedMapIndex(mission) + direction;
    mission.selectedMapIndex = Math.min(Math.max(next, 0), maps.length - 1);
  }

  onMapSliderInput(mission: UiMission, event: Event) {
    const target = event.target as HTMLInputElement | null;
    if (!target) return;
    const numeric = Number(target.value);
    if (isNaN(numeric)) return;
    const maps = mission.maps ?? [];
    if (!maps.length) return;
    mission.selectedMapIndex = Math.min(Math.max(Math.round(numeric) - 1, 0), maps.length - 1);
  }

  private getSelectedMapIndex(mission: UiMission): number {
    const maps = mission.maps ?? [];
    if (!maps.length) {
      mission.selectedMapIndex = 0;
      return 0;
    }
    const idx = mission.selectedMapIndex ?? maps.length - 1;
    const clamped = Math.min(Math.max(idx, 0), maps.length - 1);
    mission.selectedMapIndex = clamped;
    return clamped;
  }

  private getCurrentMap(mission: UiMission) {
    if (mission.maps?.length) {
      return mission.maps[this.getSelectedMapIndex(mission)];
    }
    return mission.latest_map ?? null;
  }

  private renderMapImage(
    map: UiMission['latest_map'] | null | undefined,
    missionId: number,
    variant: 'thumb' | 'full',
  ): string | null {
    if (!map?.data) return null;
    const cacheKey = `${variant}-${missionId}-${map.id ?? 'latest'}`;
    const cache = variant === 'thumb' ? this.mapPreviewCache : this.mapFullCache;
    if (cache[cacheKey]) return cache[cacheKey];

    const width = map.width ?? 0;
    const height = map.height ?? 0;
    const data = map.data ?? [];
    if (!width || !height || !data.length) return null;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const imageData = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const val = data[y]?.[x];
        let r = 200;
        let g = 200;
        let b = 200;
        if (val === 0) {
          r = g = b = 255;
        } else if (val === 100) {
          r = g = b = 0;
        } else if (typeof val === 'number' && val > 0 && val < 100) {
          const shade = 255 - Math.round((val / 100) * 255);
          r = g = b = shade;
        }
        const idx = (y * width + x) * 4;
        imageData.data[idx] = r;
        imageData.data[idx + 1] = g;
        imageData.data[idx + 2] = b;
        imageData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);

    const maxDim = Math.max(width, height);
    const target = variant === 'thumb' ? 64 : 480;
    const scale =
      variant === 'thumb'
        ? Math.max(1, Math.floor(target / maxDim))
        : maxDim > target
          ? target / maxDim
          : 1;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = Math.max(1, Math.round(width * scale));
    outCanvas.height = Math.max(1, Math.round(height * scale));
    const octx = outCanvas.getContext('2d');
    if (!octx) return null;
    octx.imageSmoothingEnabled = false;
    octx.drawImage(canvas, 0, 0, outCanvas.width, outCanvas.height);
    const url = outCanvas.toDataURL('image/png');
    cache[cacheKey] = url;
    return url;
  }
}
