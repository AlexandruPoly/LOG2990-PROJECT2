import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class ReturnService {
    constructor(private router: Router) {}

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }

    goBackToAdmin(): void {
        this.router.navigate(['/admin']);
    }

    goBackToJoin(): void {
        this.router.navigate(['/join']);
    }

    goBackToCreate(): void {
        this.router.navigate(['/creation']);
    }
}
