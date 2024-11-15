import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';

@Component({
    selector: 'app-main-page',
    standalone: true,
    templateUrl: 'initial-page.component.html',
    styleUrls: ['initial-page.component.scss'],
    imports: [RouterLink, EightBitButtonComponent, ErrorBoxComponent, StarsBackgroundComponent],
})
export class InitialPageComponent {}
