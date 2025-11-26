import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MessagesSocketService } from './services/websocket/messages-socket.service';
import { NotificationsService } from './services/notifications/notifications.service';
import { TrajectoryService } from './services/trajectory/trajectory.service';
import { MapManagerService } from './services/map-manager/map-manager';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly title = signal('ui');

  constructor(
    private messagesSocket: MessagesSocketService,
    private notifications: NotificationsService,
    private trajectoryService: TrajectoryService,
    private mapManager: MapManagerService,
  ) {}

  ngOnInit() {
    this.messagesSocket.connect().subscribe((msg) => {
      switch (msg.type) {
        case 'info':
          this.notifications.info(msg.content);
          break;

        case 'warning':
          this.notifications.warning(msg.content);
          break;

        case 'error':
          this.notifications.error(msg.content);
          break;

        case 'trajectory_blocked':
          this.notifications.warning(msg.content);
          
          this.trajectoryService.clearWaypoints();
          this.mapManager.trajectoryWaypoints = [];
          this.mapManager.draw();
          break;
      }
    });
  }
}
