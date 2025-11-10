import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from "./moveable/moveable";
import { LogViewerComponent } from "../log-viewer/log-viewer";
import { ControlBarComponent } from './control-bar/control-bar';
import { LogMessage } from '@app/models/log.model';
import { Subscription } from 'rxjs';
import { LogsSocketService } from '@app/services/websocket/logs-socket.service';
import { RobotsSocketService } from '@app/services/websocket/robots-socket.service';
import { PresenceSocketService } from '@app/services/websocket/presence-socket.service';
import { DatePipe } from '@angular/common';
import { Robot } from '@app/models/robot.model';
import { MapsSocketService } from '@app/services/websocket/maps-socket.service';

@Component({
  selector: 'app-map-page',
  imports: [CommonModule, RouterModule, MoveableComponent, ControlBarComponent, LogViewerComponent],
  standalone: true,
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
})
export class MapPage implements OnInit, OnDestroy {
  private sub: Subscription = new Subscription();
  logs: LogMessage[] = [];
  robots: Robot[] = [];
  isPrimary = false;

  constructor(
    private robotsSocket: RobotsSocketService, 
    private logsSocket: LogsSocketService,
    private mapsSocket: MapsSocketService,
    private presenceSocket: PresenceSocketService,
  ) 
  {}

  ngOnInit() {
    this.sub.add(
      this.logsSocket.connect().subscribe({
        next: (log) => {
          this.logs.push(log);
          // if (this.logs.length > 20) this.logs.shift();
        }
      })
    );

    // Track if this client is the primary controller
    this.sub.add(
      this.presenceSocket.connect().subscribe({
        next: (isPrimary) => {
          this.isPrimary = isPrimary;
        }
      })
    );

    this.sub.add(
      this.robotsSocket.connect().subscribe({
        next: (robot) => {
          if (robot.robot_id === 'limo1') {
            this.robots[0] = robot;
          } else if (robot.robot_id === 'limo2') {
            this.robots[1] = robot;
          }
        }
      })
    );

    this.sub.add(
      this.mapsSocket.connect().subscribe({
        next: (map) => {
          if (map.robot === 'limo1') {
            console.log('Map received for limo1', map);
            this.renderMap(map, 'mapCanvasLimo1');
          }
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }


  // Translate robot state to French (client)
  translateState(state: string): string {
    const translations: { [key: string]: string } = {
      'waiting': 'En attente',
      'identification': 'S\'identifie',
      'in_mission': 'En mission',
      'stopped': 'Arrêté'
    };
    return translations[state] || state;
  }


  onHideableToggle(direction: 'left' | 'right' | 'reset', moveable: MoveableComponent) {
    const distance = moveable.width * 0.8;
    let newX = moveable['x']();
    if (direction === 'left') newX -= distance;
    else if (direction === 'right') newX += distance;
    else newX = 5;
    moveable['x'].set(newX);
  }

  controlsW = 600;
  controlsH = 40;
  infosW = 300;
  infosH = 400;
  logsW = 300;
  logsH = 600;

  get rightX() { return window.innerWidth; }
  get bottomY() { return window.innerHeight; }

  renderMap(map: any, canvasId: string) {
    const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, data } = map;

    // Create ImageData for display
    const imgData = ctx.createImageData(width, height);
    let idx = 0;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = data[y][x]; // grayscale
        imgData.data[idx++] = value; // R
        imgData.data[idx++] = value; // G
        imgData.data[idx++] = value; // B
        imgData.data[idx++] = 255;   // Alpha
      }
    }

    // Draw the map (flip vertically to match ROS convention)
    ctx.putImageData(imgData, 0, 0);
  }
}
