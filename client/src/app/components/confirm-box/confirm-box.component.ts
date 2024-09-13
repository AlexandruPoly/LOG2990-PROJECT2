import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'app-confirm-box',
    standalone: true,
    templateUrl: './confirm-box.component.html',
    styleUrls: ['./confirm-box.component.scss'],
})
export class ConfirmBoxComponent {
    @Input() confirmText: string;
    @Input() cancelText: string;
    @Output() confirm: EventEmitter<void> = new EventEmitter();
    @Output() cancel: EventEmitter<void> = new EventEmitter();

    onConfirm(): void {
        this.confirm.emit();
    }

    onCancel(): void {
        this.cancel.emit();
    }
}
