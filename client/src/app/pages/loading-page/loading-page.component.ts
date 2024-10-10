import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { ReturnService } from '@app/services/return/return.service';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent],
})
export class LoadingPageComponent implements OnInit {
    accessCode: string = '';

    constructor(
        private returnService: ReturnService,
    ) {}

    generateAccessCode(): void {
        const lowerBound = 1000;
        const upperBound = 9000;

        this.accessCode = Math.floor(lowerBound + Math.random() * upperBound).toString();
    }

    ngOnInit(): void {
        this.generateAccessCode();
    }

    goBackToMenu(): void {
        this.returnService.goBackToMenu();
    }
}
