import { Component, Input, Output, EventEmitter } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';

@Component({
    selector: 'app-error-box',
    standalone: true,
    templateUrl: './error-box.component.html',
    styleUrls: ['./error-box.component.scss'],
    imports: [EightBitButtonComponent],
})
export class ErrorBoxComponent {
    @Input() message: string;
    @Output() clearError = new EventEmitter<void>();

    onClearError(): void {
        this.clearError.emit();
    }
}
