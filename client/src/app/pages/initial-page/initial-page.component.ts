import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-main-page',
    standalone: true,
    templateUrl: './initial-page.component.html',
    styleUrls: ['./initial-page.component.scss'],
    imports: [RouterLink],
})
export class InitialPageComponent {}
