import { Injectable } from '@angular/core';
import { Requests } from '../requests/requests.service';
import { BehaviorSubject } from 'rxjs';
import { Mission, Log } from '@app/models/api-types'; // <--- IMPORTED

@Injectable({ providedIn: 'root' })
export class MissionsService {
  private missionsSubject = new BehaviorSubject<Mission[]>([]);
  public missions$ = this.missionsSubject.asObservable();

  constructor(private requests: Requests) {
    this.loadMissions();
  }

  loadMissions(): void {
    // The generic <Mission[]> ensures 'response' is typed correctly
    this.requests.get<Mission[]>('missions').subscribe({
      next: (response) => {
        console.log('Missions retrieved:', response);
        // No need for manual mapping/CSV splitting anymore!
        // The Backend now returns the clean JSON structure defined in schemas.
        this.missionsSubject.next(response);
      },
      error: (error) => console.error('Error getting missions:', error),
    });
  }

  getMissionLogs(missionId: number) {
    // Typed as Log[]
    return this.requests.get<Log[]>(`logs`, { params: { mission_id: missionId } });
  }
}
