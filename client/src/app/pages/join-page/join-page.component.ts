import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { JoinPageService } from '@app/services/join-page/join-page.service';
import { ReturnService } from '@app/services/return/return.service';
import { KEY_ENTER } from 'src/const/const-validation';

@Component({
    selector: 'app-join-page',
    standalone: true,
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ReturnButtonComponent, ErrorBoxComponent],
})
export class JoinPageComponent {
    constructor(
        private joinPageService: JoinPageService,
        private returnService: ReturnService,
    ) {}

    onEnter(event: KeyboardEvent, accessCode: string): void {
        if (event.key === KEY_ENTER) {
            this.joinRoom(accessCode);
        }
    }

    async joinRoom(accessCode: string) {
        if (await this.joinPageService.joinRoom(accessCode)) {
            this.joinPageService.createCharacter();
        }
    }

    goBackToMenu(): void {
        this.returnService.goBackToMenu();
    }
}
