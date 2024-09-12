import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'eight-bit-button',
    templateUrl: 'eight-bit-button.html',
    styleUrls: ['eight-bit-button.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class EightBitButton {
    @Input() label: string = 'Button';
    @Input() color: string = 'Color';
    @Input() size: string = 'Size';
    @Input() width: string = 'auto';
    @Output() onClick = new EventEmitter<Event>();

    handleClick(event: Event) {
        this.onClick.emit(event);
    }
}
