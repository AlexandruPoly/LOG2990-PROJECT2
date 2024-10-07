import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent,ChatAndLogsComponent],
})
export class LoadingPageComponent implements OnInit {
    accessCode: string = '';

    constructor(private router: Router) {}

    generateAccessCode(): void {
        const lowerBound = 1000;
        const upperBound = 9000;

        this.accessCode = Math.floor(lowerBound + Math.random() * upperBound).toString();
    }

    ngOnInit(): void {
        this.generateAccessCode();
    }

    goBackToMenu(): void {
        this.router.navigate(['/']);
    }
}
