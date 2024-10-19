import { Component, Input } from '@angular/core';
import { Character } from '@app/interfaces/character';

@Component({
    selector: 'app-player-list-game-view',
    templateUrl: './player-list-game-view.component.html',
    styleUrls: ['./player-list-game-view.component.scss'],
    standalone: true,
})
export class PlayerListGameViewComponent {
    @Input() characterList: Character[];
    @Input() currentCharacter: Character;
}
