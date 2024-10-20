import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayerListGameViewComponent } from '@app/components/player-list-game-view/player-list-game-view.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GamePageService } from '@app/services/game-page/game-page.service';

@Component({
    selector: 'app-game-view',
    templateUrl: 'game-page.component.html',
    styleUrls: ['game-page.component.scss'],
    standalone: true,
    imports: [
        SidebarComponent,
        CommonModule,
        EightBitButtonComponent,
        StarsBackgroundComponent,
        GameMapComponent,
        ChatAndLogsComponent,
        PlayerListGameViewComponent,
    ],
})
export class GamePageComponent implements OnInit {
    constructor(public gamePageService: GamePageService) {}
    ngOnInit(): void {
        this.gamePageService.connect();
    }
}
