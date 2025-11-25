import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MessagesSocketService } from './services/websocket/messages-socket.service';
import { NotificationsService } from './services/notifications/notifications.service';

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
      }
    });
  }
}
