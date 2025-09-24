import { Component } from '@angular/core';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import { Requests } from "@app/services/requests/requests.service";

@Component({
  selector: 'app-control-bar',
  standalone: true,
  imports: [MatExpansionModule, MatButtonModule, MatIconModule],
  templateUrl: './control-bar.html',
  styleUrls: ['./control-bar.scss']
})

export class ControlBarComponent {
  constructor(private requests: Requests) {}

  isRunning = false; // état initial → arrêté

  toggleStartFinishMission() {
    this.isRunning = !this.isRunning;
    if (this.isRunning) {
      // Démarrer la mission
      this.requests.post('robots/start', {"robot_ids": ["all"]}).subscribe({
        next: (response) => {
          console.log('Mission started:', response);
        },
        error: (error) => {
          console.error('Error starting mission:', error);
          this.isRunning = false; // Revert state on error
        }
      });
    } else {
      // Terminer la mission
      this.requests.post('robots/stop', {"robot_ids": ["all"]}).subscribe({
        next: (response) => {
          console.log('Mission finished:', response);
        },
        error: (error) => {
          console.error('Error finishing mission:', error);
          this.isRunning = true; // Revert state on error
        }
      });
    }
  }

  identify_2() {
    this.requests.post('robots/identify', {"robot_ids": ["limo2"]}).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error) => {
        console.error('Error sending identify command:', error);
      }
    });
  }
  
  identify_1() {
    this.requests.post('robots/identify', {"robot_ids": ["limo1"]}).subscribe({
      next: (response) => {
        console.log('Identify command sent:', response);
      },
      error: (error) => {
        console.error('Error sending identify command:', error);
      }
    });
  }
}
