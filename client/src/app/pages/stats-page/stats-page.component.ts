import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { Character } from '@common/character';
import { GameStats } from '@common/game-stats';
import {
    MAX_STATS_INDEX,
    PERCENTAGE,
    PLAYER_STATS_STRINGS,
    PLAYER_STATS_TABLE,
    PRESSED_ARROWS,
    SET_INDEX_TILES,
    UNPRESSED_ARROWS,
} from 'src/const/cons-stats-page';
import { ConstRoutes } from 'src/const/const-router';

@Component({
    selector: 'app-stats-game-page',
    templateUrl: 'stats-page.component.html',
    styleUrls: ['stats-page.component.scss'],
    standalone: true,
    imports: [CommonModule, ChatAndLogsComponent, StarsBackgroundComponent, EightBitButtonComponent, RouterLink],
})
export class StatsPageComponent implements OnInit, OnDestroy {
    characterList: Character[];
    gameStats: GameStats;
    buttonPressedIndex: number;
    buttonImages: boolean[];
    statsTitles = PLAYER_STATS_STRINGS;
    constructor(
        private gameDataService: GameDataService,
        private chatAndLogsService: ChatAndLogsSocketService,
        private router: Router,
    ) {}
    get userName(): string {
        return this.gameDataService.playerCharacter.name;
    }
    get accessCode(): string {
        return this.gameDataService.accessCode;
    }
    initialize() {
        this.characterList = [...history.state.characterList];
        this.gameStats = { ...history.state.gameStats };
        this.buttonPressedIndex = -1;
        this.buttonImages = new Array(MAX_STATS_INDEX).fill(true);
    }
    ngOnInit() {
        this.initialize();
    }
    ngOnDestroy() {
        this.disconnect();
    }
    disconnect() {
        this.router.navigate([ConstRoutes.Home]);
        this.gameDataService.disconnect();
        this.chatAndLogsService.disconnect();
    }
    showPercentage(tileTab: string[], total: number): number {
        if (total === 0) return PERCENTAGE;
        if (!tileTab || tileTab.length === 0) return 0;
        return Number(((tileTab.length / total) * PERCENTAGE).toFixed(0));
    }
    isButtonPressed(index: number): boolean {
        return this.buttonPressedIndex === index;
    }
    getButtonImage(index: number): string {
        const imageIndex = this.buttonImages[index] ? 0 : 1;
        return this.isButtonPressed(index) ? PRESSED_ARROWS[imageIndex] : UNPRESSED_ARROWS[imageIndex];
    }
    changeButtonImageAndSortList(index: number): void {
        this.buttonPressedIndex = index;
        this.buttonImages[index] = !this.buttonImages[index];
        this.sortCharacterList(index);
    }
    getStatValue(statIndex: number, playerIndex: number): number {
        const sortKey = PLAYER_STATS_TABLE[statIndex];
        if (!sortKey) return 0;
        if (statIndex >= SET_INDEX_TILES) {
            const total = statIndex === SET_INDEX_TILES ? this.gameStats.totalTile : this.gameStats.totalItem;
            return this.showPercentage(this.characterList[playerIndex].playerStat[sortKey] as string[], total);
        }
        return this.characterList[playerIndex].playerStat[sortKey] as number;
    }
    sortCharacterList(index: number): void {
        const isAscending = this.buttonImages[index];
        this.characterList.sort((a, b) => {
            const indexA = this.characterList.indexOf(a);
            const indexB = this.characterList.indexOf(b);
            const diff = this.getStatValue(index, indexB) - this.getStatValue(index, indexA);
            return isAscending ? diff : -diff;
        });
    }
}
