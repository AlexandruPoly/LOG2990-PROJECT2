import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-eight-bit-button',
    templateUrl: 'eight-bit-button.html',
    styleUrls: ['eight-bit-button.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class EightBitButtonComponent {
    @Input() label: string = 'Button';
    @Input() color: string = 'Color';
    @Output() buttonClick = new EventEmitter<Event>();

    handleClick(event: Event) {
        this.buttonClick.emit(event);
    }
}
