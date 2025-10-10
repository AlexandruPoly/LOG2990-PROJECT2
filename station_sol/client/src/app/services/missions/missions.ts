import { Injectable } from '@angular/core';
import { Mission } from '@app/models/mission.model';

@Injectable({
  providedIn: 'root'
})

export class Missions {
  private missionList: Mission[] = [
    {
      id: 1,
      time: new Date(),
      duration: 5,
      robots: [{ nom: 'Robot1', etat: 'Attente' }],
      distance: 100,
      logs: 'Mission 1 logs'
    },
    {
      id: 2,
      time: new Date(),
      duration: 10,
      robots: [{ nom: 'Robot2', etat: 'Attente' }],
      distance: 200,
      logs: 'Mission 2 logs'
    },
  ];

  getRandomMission(): Mission {
    const randomIndex = Math.floor(Math.random() * this.missionList.length);
    return this.missionList[randomIndex];
  }
  
  get Missions(): Mission[] {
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
