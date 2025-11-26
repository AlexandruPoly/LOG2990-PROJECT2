import { Component, Input, Output, EventEmitter, ElementRef, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { WsLogMessage } from 'types/websocket';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-log-viewer',
  standalone: true,
  imports: [CommonModule, DatePipe, MatIconModule, MatButtonModule],
  templateUrl: './log-viewer.html',
  styleUrls: ['./log-viewer.scss'],
})
export class LogViewerComponent {
  @Input() logs: WsLogMessage[] | string | null | undefined = null;

  @Input() title: string = 'Logs';

  @Input() showTimestamp = true;

  @Input() maxItems = 0;

  @Input() closable = false;

  @Input() showHeader = true;

  @Input() theme: 'dark' | 'light' = 'light';
  @Output() closed = new EventEmitter<void>();

  @ViewChild('logContent') private logContent?: ElementRef<HTMLElement>;
  private _lastLogCount = 0;

  get isArray(): boolean {
    return Array.isArray(this.logs);
  }
  get logArray(): WsLogMessage[] {
    return Array.isArray(this.logs) ? (this.logs as WsLogMessage[]) : [];
  }
  get trimmedLogs(): WsLogMessage[] {
    if (!this.maxItems || this.maxItems <= 0) return this.logArray;
    const len = this.logArray.length;
    return len <= this.maxItems ? this.logArray : this.logArray.slice(len - this.maxItems);
  }

  ngAfterViewChecked(): void {
    // Auto-scroll to bottom when new logs arrive
    const currentCount = this.trimmedLogs.length;
    if (this.logContent && currentCount !== this._lastLogCount) {
      try {
        const el = this.logContent.nativeElement;
        el.scrollTop = el.scrollHeight;
      } catch (err) {
        console.error('Failed to auto-scroll log viewer:', err);
      }
      this._lastLogCount = currentCount;
    }
  }

  onClose() {
    this.closed.emit();
  }

  formatLog(log: WsLogMessage): string {
    const timestamp = this.showTimestamp
      ? new Date(log.timestamp).toLocaleTimeString('fr-CA', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      : '';

    const level = log.level ? `[${log.level.padEnd(5)}]` : '';
    const node = log.node ? `[${log.node}]` : '';
    const timestampStr = timestamp ? `[${timestamp}]` : '';

    return `${timestampStr}${level}${node} ${log.message}`;
  }
}
