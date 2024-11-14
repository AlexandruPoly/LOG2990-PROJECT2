import { Component, OnDestroy } from '@angular/core';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameDataService } from '@app/services/in-game/game-data.service';

@Component({
    selector: 'stats-game-view',
    templateUrl: 'stats-page.component.html',
    styleUrls: ['stats-page.component.scss'],
    standalone: true,
    imports: [ChatAndLogsComponent, StarsBackgroundComponent],
})
export class StatsPageComponent implements OnDestroy {
    constructor(private gameDataService: GameDataService) {}
    get userName(): string {
        return this.gameDataService.playerCharacter.name;
    }
    get accessCode(): string {
        return this.gameDataService.accessCode;
    }
    ngOnDestroy(): void {
        this.gameDataService.disconnect();
    }
}
