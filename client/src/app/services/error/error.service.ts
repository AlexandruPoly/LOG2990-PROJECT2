import { Injectable, WritableSignal, signal } from '@angular/core';

@Injectable({
    providedIn: 'root',
})

export class ErrorService {
    // TODO
    errorMessage: WritableSignal<string | null> = signal(null);
    
    showError(errorMessage: string): void {
        this.errorMessage.set(errorMessage);
    }

    onClearError(): void {
        this.errorMessage.set(null);
    }
}
