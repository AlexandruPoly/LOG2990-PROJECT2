import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
    selector: 'app-stars-background',
    template: `
        <div class="stars"></div>
        <div class="twinkling"></div>
        <div class="clouds"></div>
    `,
    styleUrls: ['stars-background.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class StarsBackgroundComponent {}
