import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';

@Component({
    selector: 'app-return-button',
    templateUrl: 'return-button.component.html',
    styleUrls: ['return-button.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class ReturnButtonComponent {
    @Output() return: EventEmitter<void> = new EventEmitter();
    
    onReturn(): void {
        this.return.emit();
    }
}