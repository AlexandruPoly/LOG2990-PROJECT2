import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-creation-page',
    standalone: true,
    templateUrl: './creation-page.component.html',
    styleUrls: ['./creation-page.component.scss'],
    imports: [RouterOutlet],
})
export class CreationPageComponent {}