import { Component, WritableSignal } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorService } from '@app/services/error/error.service';

@Component({
    selector: 'app-error-box',
    standalone: true,
    templateUrl: './error-box.component.html',
    styleUrls: ['./error-box.component.scss'],
    imports: [EightBitButtonComponent],
})
export class ErrorBoxComponent {
    errorMessage: WritableSignal<string | null>;

    constructor(
        private errorService: ErrorService,
    ) {
        this.errorMessage = this.errorService.errorMessage;
    }

    showError(errorMessage: string): void {
        this.errorService.showError(errorMessage);
    } 

    onClearError(): void {
        this.errorService.onClearError();
    }
}
