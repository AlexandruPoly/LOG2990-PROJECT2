import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-error-box',
    standalone: true,
    templateUrl: './error-box.component.html',
    styleUrls: ['./error-box.component.scss'],
})
export class ErrorBoxComponent {
    @Input() message: string;
    @Output() clearError = new EventEmitter<void>();

    onClearError(): void {
        this.clearError.emit();
    }
}
