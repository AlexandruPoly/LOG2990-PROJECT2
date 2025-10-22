import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MoveableComponent } from './moveable/moveable';
import { ControlBarComponent } from './control-bar/control-bar';
import { LogMessage } from '@app/models/log.model';
import { Subscription } from 'rxjs';
import { LogsService } from '@app/services/logs/logs';
import { DatePipe } from '@angular/common';
import { RobotStatusWsService } from '../services/status/ws.service';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { AsyncPipe } from '@angular/common';            // 👈 add this

@Component({
  selector: 'app-map-page',
  standalone: true,
  imports: [RouterModule, MoveableComponent, ControlBarComponent, DatePipe, AsyncPipe],
  templateUrl: './map-page.html',
  styleUrl: './map-page.scss',
  standalone: true,
})
export class MapPage implements OnInit {
  constructor(private statusWs: RobotStatusWsService) {}

  robot1Title$!: Observable<string>;
  robot2Title$!: Observable<string>;

  ngOnInit() {
    // open WS
    this.statusWs.connect();

    // build titles from live status
    this.robot1Title$ = this.statusWs.robot$('limo1').pipe(
      map(r => `Infos robot 1 — ${this.translate(r?.state)}`),
      startWith('Infos robot 1 — Waiting...')
    );
    this.robot2Title$ = this.statusWs.robot$('limo2').pipe(
      map(r => `Infos robot 2 — ${this.translate(r?.state)}`),
      startWith('Infos robot 2 — Waiting...')
    );
  }

  private translate(state?: string): string {
    switch (state) {
      case 'waiting': return 'En attente';
      case 'in_action': return 'En mission';
      case 'stopped': return 'Arrêté';
      default: return '…';
    }
  }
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
}
