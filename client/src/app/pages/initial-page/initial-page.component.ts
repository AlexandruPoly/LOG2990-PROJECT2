import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EightBitButtonComponent } from '../../components/eight-bit-button/eight-bit-button.component';

@Component({
    selector: 'app-main-page',
    standalone: true,
    templateUrl: 'initial-page.component.html',
    styleUrls: ['initial-page.component.scss'],
    imports: [RouterLink, EightBitButtonComponent],
})
export class InitialPageComponent {}
