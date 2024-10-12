import { Component, Input, EventEmitter, Output } from '@angular/core';
import { Player } from '@app/interfaces/player';

@Component({
    selector: 'app-player-list',
    standalone: true,
    templateUrl: './player-list.component.html',
    styleUrls: ['./player-list.component.scss'],
})
export class PlayerListComponent {
    @Input() players: Player[] = [];
    @Output() playerClicked = new EventEmitter<Player>();

    onPlayerClick(player: Player): void {
        this.playerClicked.emit(player);
    }
}
