import { Injectable } from '@angular/core';
import { Mission } from '@app/models/mission.model';
import { Requests } from '../requests/requests.service';

@Injectable({
  providedIn: 'root'
})

export class Missions {
  constructor(private requests: Requests) {}

  private missionList: Mission[] = [
    {
      id: 1,
      time: new Date(),
      duration: 5,
      robots: [{ robot_id: 'Robot1', state: 'waiting' }],
      distance: 100,
      logs: 'Mission 1 logs'
    },
    {
      id: 2,
      time: new Date(),
      duration: 10,
      robots: [{ robot_id: 'Robot2', state: 'in_action' }],
      distance: 200,
      logs: 'Mission 2 logs'
    },
  ];

  getRandomMission(): Mission {
    const randomIndex = Math.floor(Math.random() * this.missionList.length);
    return this.missionList[randomIndex];
  }

  loadMissions(): void {
      this.requests.get('missions').subscribe({
        next: (response) => {
          console.log('Missions retrieved:', response);
          this.missionList = response as Mission[];
        },
        error: (error) => {
          console.error('Error getting missions:', error);
        }
      });
  }

  get missions(): Mission[] {
    return this.missionList;
  }

  addMission(mission: Mission): void {
    this.missionList.push(mission);
  }

  removeMission(missionId: number): void {
    this.missionList = this.missionList.filter(mission => mission.id !== missionId);
  }

  updateMission(updatedMission: Mission): void {
    const index = this.missionList.findIndex(mission => mission.id === updatedMission.id);
    if (index !== -1) {
      this.missionList[index] = updatedMission;
    }
  }
}
