import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { LogMessage } from '@app/models/log.model';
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
  /** Logs can be either an array of structured LogMessage or a plain string */
  @Input() logs: LogMessage[] | string | null | undefined = null;
  /** Optional title for header */
  @Input() title: string = 'Logs';
  /** Show timestamps if present in structured logs */
  @Input() showTimestamp = true;
  /** Limit number of structured logs displayed (0 = no limit) */
  @Input() maxItems = 0;
  /** Allow closing when embedded outside moveable */
  @Input() closable = false;
  /** Show the built-in header (title + close). Can be hidden to embed in custom containers */
  @Input() showHeader = true;
  /** Visual theme: dark (default) or light */
  @Input() theme: 'dark' | 'light' = 'light';
  @Output() closed = new EventEmitter<void>();

  get isArray(): boolean {
    return Array.isArray(this.logs);
  }
  get logArray(): LogMessage[] {
    return Array.isArray(this.logs) ? (this.logs as LogMessage[]) : [];
  }
  get trimmedLogs(): LogMessage[] {
    if (!this.maxItems || this.maxItems <= 0) return this.logArray;
    const len = this.logArray.length;
    return len <= this.maxItems ? this.logArray : this.logArray.slice(len - this.maxItems);
  }

  onClose() {
    this.closed.emit();
  }
}
