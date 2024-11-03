import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { Character } from '@common/character';
import { ExitedPlayers } from '@common/exited-players';
import { WIN_CONDITION } from 'src/const/const-game-map';

@Component({
    selector: 'app-player-list-game-view',
    templateUrl: './player-list-game-view.component.html',
    styleUrls: ['./player-list-game-view.component.scss'],
    imports: [CommonModule],
    standalone: true,
})
export class PlayerListGameViewComponent {
    @Input() characterList: Character[];
    @Input() currentCharacter: Character;
    @Input() exitedPlayers: ExitedPlayers[] = [];
    readonly combatsToWin = WIN_CONDITION;
    constructor(
        private gamePageService: GamePageService,
        private gameDataService: GameDataService,
    ) {}
    get activePlayerID(): string {
        return this.gameDataService.activePlayerID;
    }

    statToArray(stat: number): number[] {
        return this.gamePageService.statToArray(stat);
    }
}
