import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { CombatViewComponent } from '@app/components/combat-interface/combat-view.component';
import { ConfirmBoxComponent } from '@app/components/confirm-box/confirm-box.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { GameViewCharacterInfoComponent } from '@app/components/game-view-character-info/game-view-character-info.component';
import { GameViewMessageComponent } from '@app/components/game-view-message/game-view-message.component';
import { InventoryFullMessageComponent } from '@app/components/inventory-full-message/inventory-full-message.component';
import { GameMapComponent } from '@app/components/map/game-map.component';
import { PlayerListGameViewComponent } from '@app/components/player-list-game-view/player-list-game-view.component';
import { SidebarComponent } from '@app/components/sidebar/sidebar.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { TileInfosViewerComponent } from '@app/components/tile-infos-viewer/tile-infos-viewer.component';
import { Coordinate } from '@app/interfaces/coordinate';
import { GameMap } from '@app/interfaces/game-map';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { Character } from '@common/character';
import { KEY_D } from 'src/const/const-validation';
import { Subscription } from 'rxjs';
import { ConstRoutes } from 'src/const/const-router';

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
        CombatViewComponent,
        ConfirmBoxComponent,
        GameViewMessageComponent,
        GameViewCharacterInfoComponent,
        TileInfosViewerComponent,
        InventoryFullMessageComponent,
    ],
})
export class GamePageComponent implements OnInit, OnDestroy {
    private routerSubscription: Subscription;
    constructor(
        private gamePageService: GamePageService,
        private inGameService: InGameService,
        private gameDataService: GameDataService,
        private router: Router,
    ) {}

    get isDebugEnabled(): boolean {
        return this.gameDataService.isDebugEnabled;
    }

    get playerWon(): Character | undefined {
        return this.gameDataService.playerWon;
    }

    get attackerDice(): number {
        return this.gameDataService.attackerDice;
    }

    get defenderDice(): number {
        return this.gameDataService.defenderDice;
    }

    get gameMap(): GameMap {
        return this.gameDataService.gameMap;
    }

    get playerCharacter(): Character {
        return this.gameDataService.playerCharacter;
    }

    get accessCode(): string {
        return this.gameDataService.accessCode;
    }

    get characterList(): Character[] {
        return this.gameDataService.characterList;
    }

    get exitedPlayers(): Character[] {
        return this.gameDataService.exitedPlayers;
    }

    get opponentCharacter(): Character {
        return this.gameDataService.opponentCharacter;
    }

    get inCombat(): boolean {
        return this.gameDataService.inCombat;
    }

    get myTurn(): boolean {
        return this.gameDataService.myTurn;
    }

    get countDown(): number {
        return this.gameDataService.serverCountDown;
    }

    get isActivePlayer(): boolean {
        return this.gameDataService.isActivePlayer;
    }

    get showForfeitConfirm(): boolean {
        return this.gameDataService.showForfeitConfirm;
    }

    get possibleActionTab(): Coordinate[] {
        return this.gameDataService.possibleActionTab;
    }

    get isPerformingAction(): boolean {
        return this.gameDataService.isPerformingAction;
    }

    get activePlayerId(): string {
        return this.gameDataService.activePlayerID;
    }

    get isBetweenTurns(): boolean {
        return this.gameDataService.isBetweenTurns;
    }

    get isInventoryFull(): boolean {
        if (!this.gameDataService.playerCharacter.inventory) return false;
        return this.gameDataService.playerCharacter.inventory.length > 2;
    }

    @HostListener('window:keydown', ['$event'])
    onPressD(event: KeyboardEvent): void {
        if (event.key === KEY_D) this.inGameService.changeDebugState();
    }

    @HostListener('window:resize', [])
    onResize() {
        this.gamePageService.onResize();
    }

    @HostListener('document:visibilitychange', [])
    onVisibilityChange() {
        if (document.visibilityState === 'visible') {
            this.gamePageService.onResize();
        }
    }

    ngOnInit(): void {
        this.gamePageService.initialize();
        this.routerSubscription = this.router.events.subscribe((event) => {
            if (event instanceof NavigationStart) {
                const targetUrl = event.url;

                if (!targetUrl.includes(ConstRoutes.Stats)) {
                    this.gamePageService.disconnect();
                }
            }
        });
    }
    ngOnDestroy(): void {
        if (this.routerSubscription) {
            this.routerSubscription.unsubscribe();
        }
    }
    statToArray(stat: number): number[] {
        return this.gamePageService.statToArray(stat);
    }

    endTurn() {
        this.inGameService.endTurn();
    }

    onLeftClick(coordinate: Coordinate): void {
        this.gamePageService.handleLeftClick(coordinate);
    }

    onRightClick(coordinate: Coordinate): void {
        this.gamePageService.handleRightClick(coordinate);
    }

    onMouseHover(coordinate: Coordinate): void {
        this.gamePageService.handleMouseHover(coordinate);
    }

    forfeitGame() {
        this.inGameService.forfeitGame();
    }

    onCancel() {
        this.inGameService.cancelForfeit();
    }

    quitGame() {
        this.router.navigate([ConstRoutes.Home]);
    }

    performAction() {
        this.inGameService.performAction();
    }

    playerTurn(): Character {
        return this.characterList.find((character) => character.id === this.activePlayerId) ?? ({} as Character);
    }
    goToStats() {
        this.gameDataService.playerWon = undefined;
        this.inGameService.goToStats();
    }
}
