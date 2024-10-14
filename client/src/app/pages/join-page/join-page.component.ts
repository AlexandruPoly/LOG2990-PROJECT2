import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { JoinPageService } from '@app/services/join-page/join-page.service';

@Component({
    selector: 'app-join-page',
    standalone: true,
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    imports: [
        CommonModule,
        StarsBackgroundComponent,
        EightBitButtonComponent,
        ReturnButtonComponent,
        ErrorBoxComponent,
        CharacterCreationDialogComponent,
    ],
})
export class JoinPageComponent {
    constructor(private joinPageService: JoinPageService) {}

    createCharacter(): void {
        this.joinPageService.createCharacter();
    }

    onEnter(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            this.createCharacter();
            // this.submitAccessCode();
        }
    }
}
