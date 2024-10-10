import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ReturnService } from '@app/services/return/return.service';

@Component({
    selector: 'app-return-button',
    templateUrl: 'return-button.component.html',
    styleUrls: ['return-button.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class ReturnButtonComponent {
    constructor(
        private returnService: ReturnService
    ) {}

    goBackToMenu(): void {
        this.returnService.goBackToMenu();
    }
}