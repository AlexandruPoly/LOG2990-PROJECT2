import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-eight-bit-button',
    templateUrl: 'eight-bit-button.component.html',
    styleUrls: ['eight-bit-button.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class EightBitButtonComponent {
export class EightBitButtonComponent {
    @Input() label: string = 'Button';
    @Input() color: string = 'Color';
    @Output() clickTheButton = new EventEmitter<Event>();

    handleClick(event: Event) {
        this.clickTheButton.emit(event);
    }
}
