import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Player } from '@app/interfaces/player';
import { ReturnService } from '@app/services/return/return.service';

@Component({
    selector: 'app-loading-page',
    standalone: true,
    templateUrl: './loading-page.component.html',
    styleUrls: ['./loading-page.component.scss'],
    imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ChatAndLogsComponent],
})
export class LoadingPageComponent {
    accessCode: string = '';
    players: Player[];

    constructor(
        private returnService: ReturnService,
        private router: Router,
    ) {}

    startGame(): void {
        this.router.navigate(['/game'], {
            state: { character: history.state.character, gameMap: history.state.gameMap },
        });
    }

    goBackToMenu(): void {
        this.returnService.goBackToMenu();
    }
}
