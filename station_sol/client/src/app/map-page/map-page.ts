import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from "./moveable/moveable";
import { LogViewerComponent } from "../log-viewer/log-viewer";
import { ControlBarComponent } from './control-bar/control-bar';
import { LogMessage } from '@app/models/log.model';
import { Subscription } from 'rxjs';
import { LogsService } from '@app/services/logs/logs';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-map-page',
  imports: [RouterModule, MoveableComponent, ControlBarComponent, LogViewerComponent],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
  standalone: true
})
export class MapPage {
  constructor(private logsService: LogsService) {}

  logs: LogMessage[] = [];
  private sub?: Subscription;

  ngOnInit() {
    this.sub = this.logsService.connect().subscribe({
      next: (log) => {
        this.logs.push(log);
        if (this.logs.length > 20) this.logs.shift();
      }
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
  
  onHideableToggle(direction: 'left' | 'right' | 'reset', moveable: MoveableComponent) {
    const distance = moveable.width * 0.8;
    let newX = moveable['x']();

    if (direction === 'left') {
      newX -= distance;
    } else if (direction === 'right') {
      newX += distance;
    } else if (direction === 'reset') {
      newX = 5;
    }

    moveable['x'].set(newX); // update signal
  }

  controlsW = 600;
  controlsH = 40;
  infosW = 300;
  infosH = 400;
  logsW = 300;
  logsH = 600;

  get rightX() {
    return window.innerWidth;
  }
  get bottomY() {
    return window.innerHeight;
  }
}
