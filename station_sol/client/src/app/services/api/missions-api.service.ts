import { Injectable } from '@angular/core';
import { Requests } from '../requests/requests.service';
import { Observable } from 'rxjs';
import { Mission as ApiMission, Log, Map } from '@app/models/api-types';

@Injectable({ providedIn: 'root' })
export class MissionsApiService {
  constructor(private requests: Requests) {}

  getAll(): Observable<ApiMission[]> {
    return this.requests.get<ApiMission[]>('missions');
  }

  getLogs(missionId: number): Observable<Log[]> {
    return this.requests.get<Log[]>('logs', {
      params: { mission_id: missionId },
    });
  }

  getMaps(missionId: number, limit: number = 1): Observable<Map[]> {
    return this.requests.get<Map[]>('maps', {
      params: { mission_id: missionId, limit: limit },
    });
  }
}
