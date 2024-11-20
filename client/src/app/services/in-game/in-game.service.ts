import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GameMap } from '@app/interfaces/game-map';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { CombatService } from '@app/services/in-game/combat/combat.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { GameStats } from '@common/game-stats';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { ConstRoutes } from 'src/const/const-router';

@Injectable({
    providedIn: 'root',
})
export class InGameService {
    private activeAnimation: boolean = false;

    constructor(
        private router: Router,
        private gameDataService: GameDataService,
        private drawingService: DrawingService,
        private combatService: CombatService,
    ) {}

    initialize() {
        this.configureBaseSocketFeatures();
        this.combatService.initialize();
        if (this.gameDataService.playerCharacter.isAdmin) {
            this.startGame();
        }
    }

    drawEverythingBack() {
        this.drawingService.clearCanvas(Layer.BACK);
        if (
            this.gameDataService.isActivePlayer &&
            !this.activeAnimation &&
            !this.gameDataService.isPerformingAction &&
            !this.gameDataService.inCombat
        ) {
            const tileCoordinate: Coordinate[] = [];
            for (const possibleMove of this.gameDataService.possibleMoves) {
                tileCoordinate.push(possibleMove.coordinate);
            }
            this.drawingService.drawPossibleMove(Layer.BACK, tileCoordinate);
        }
        for (const character of this.gameDataService.characterList) {
            this.drawingService.drawImage(Layer.BACK, character.skin.skinUrl, character.position);
        }
    }

    drawEverythingFront(coordinate: Coordinate): void {
        if (!this.activeAnimation && !this.gameDataService.isPerformingAction && !this.gameDataService.inCombat) {
            this.drawingService.clearCanvas(Layer.FRONT);
            this.drawingService.drawHoverZone(Layer.FRONT, coordinate);
            if (this.gameDataService.isActivePlayer) {
                for (const possibleMove of this.gameDataService.possibleMoves) {
                    if (possibleMove.coordinate.x === coordinate.x && possibleMove.coordinate.y === coordinate.y) {
                        this.drawingService.drawFullPath(Layer.FRONT, possibleMove.path);
                        break;
                    }
                }
            }
        }
    }

    leftClick(coordinate: Coordinate) {
        this.drawingService.clearCanvas(Layer.FRONT);
        if (this.gameDataService.isPerformingAction) {
            if (this.gameDataService.possibleActionTab.find((action) => action.x === coordinate.x && action.y === coordinate.y)) {
                this.gameDataService.socketClientService.send(SocketEvent.ActionPerformed, {
                    accessCode: this.gameDataService.accessCode,
                    destination: coordinate,
                    character: this.gameDataService.playerCharacter,
                });
            }
            this.gameDataService.isPerformingAction = false;
        } else {
            if (this.gameDataService.isActivePlayer) {
                for (const possibleMove of this.gameDataService.possibleMoves) {
                    if (possibleMove.coordinate.x === coordinate.x && possibleMove.coordinate.y === coordinate.y) {
                        this.gameDataService.socketClientService.send(SocketEvent.PlayerMoved, {
                            accessCode: this.gameDataService.accessCode,
                            character: this.gameDataService.playerCharacter,
                            destination: coordinate,
                        });
                        this.activeAnimation = true;
                    }
                }
            }
        }
    }

    teleportPlayer(coordinate: Coordinate) {
        this.gameDataService.socketClientService.send(SocketEvent.PlayerTeleported, {
            accessCode: this.gameDataService.accessCode,
            character: this.gameDataService.playerCharacter,
            destination: coordinate,
        });
        this.activeAnimation = true;
    }

    flee() {
        this.combatService.flee();
    }

    attack() {
        this.combatService.attack();
    }

    startGame() {
        this.gameDataService.socketClientService.send(SocketEvent.StartFirstTurn, this.gameDataService.accessCode);
    }

    endTurn() {
        this.gameDataService.socketClientService.send(SocketEvent.EndTurn, this.gameDataService.accessCode);
    }

    forfeitGame() {
        this.gameDataService.showForfeitConfirm = true;
    }

    cancelForfeit() {
        this.gameDataService.showForfeitConfirm = false;
    }

    performAction() {
        this.gameDataService.isPerformingAction = true;
        this.drawEverythingBack();
        this.drawingService.clearCanvas(Layer.FRONT);
        this.drawingService.drawPossibleAction(Layer.FRONT, this.gameDataService.possibleActionTab);
    }
    goToStats() {
        this.gameDataService.characterList = this.gameDataService.characterList.concat(this.gameDataService.exitedPlayers);
        this.router.navigate([ConstRoutes.Stats], {
            state: { gameStats: this.gameDataService.gameStats, characterList: this.gameDataService.characterList },
        });
    }
    changeDebugState() {
        if (this.gameDataService.playerCharacter.isAdmin)
            this.gameDataService.socketClientService.send(SocketEvent.ChangeDebugState, this.gameDataService.accessCode);
    }
    dropItem(item: string) {
        this.gameDataService.socketClientService.send(SocketEvent.ItemDropped, {
            accessCode: this.gameDataService.accessCode,
            character: this.gameDataService.playerCharacter,
            item,
        });
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.ChangeDebugState, (data: { debugState: boolean }) => {
            this.gameDataService.isDebugEnabled = data.debugState;
        });

        this.gameDataService.socketClientService.on(SocketEvent.CountDownUpdate, (timerCountDown: number) => {
            this.gameDataService.serverCountDown = timerCountDown;
        });

        this.gameDataService.socketClientService.on(SocketEvent.StartBreak, (activePlayerId: string) => {
            this.gameDataService.activePlayerID = activePlayerId;
            this.gameDataService.isActivePlayer = this.gameDataService.playerCharacter.id === activePlayerId;
            this.gameDataService.isBetweenTurns = true;
        });
        this.gameDataService.socketClientService.on(SocketEvent.BreakTimerExpired, () => {
            this.gameDataService.isBetweenTurns = false;
        });
        this.gameDataService.socketClientService.on(SocketEvent.StartTurn, () => {
            this.gameDataService.socketClientService.send(SocketEvent.PossibleActions, this.gameDataService.accessCode);
            this.gameDataService.isActivePlayer = true;
            this.drawEverythingBack();
        });
        this.gameDataService.socketClientService.on(SocketEvent.ResumeTurn, () => {
            this.gameDataService.socketClientService.send(SocketEvent.PossibleActions, this.gameDataService.accessCode);
            this.activeAnimation = false;
        });
        this.gameDataService.socketClientService.on(SocketEvent.EndTurn, () => {
            if (this.gameDataService.playerCharacter.inventory.length > 2) {
                this.dropItem(this.gameDataService.playerCharacter.inventory[0]);
            }
            this.gameDataService.isActivePlayer = false;
            this.gameDataService.isPerformingAction = false;
            this.gameDataService.possibleActionTab = [];
            this.gameDataService.possibleMoves = [];
            this.drawEverythingBack();
        });

        this.gameDataService.socketClientService.on(SocketEvent.UpdatePlayerList, (characterList: Character[]) => {
            this.gameDataService.characterList = characterList;
            this.gameDataService.playerCharacter = characterList.find((p) => p.id === this.gameDataService.playerCharacter.id) as Character;
            this.drawEverythingBack();
        });
        this.gameDataService.socketClientService.on(
            SocketEvent.PossibleActions,
            (data: { possibleMoves: ReachableTileInfo[]; actionTab: Coordinate[] }) => {
                this.gameDataService.possibleMoves = data.possibleMoves;
                this.gameDataService.possibleActionTab = data.actionTab;
                this.drawEverythingBack();
            },
        );

        this.gameDataService.socketClientService.on(SocketEvent.DoorAction, (data: { gameMap: GameMap; playerList: Character[] }) => {
            this.gameDataService.gameMap = data.gameMap;
            this.gameDataService.characterList = data.playerList;
        });
        this.gameDataService.socketClientService.on(
            SocketEvent.PlayerLeft,
            (data: { exitedPlayers: Character[]; gameMap: GameMap; characterList: Character[] }) => {
                this.gameDataService.exitedPlayers = data.exitedPlayers;
                this.gameDataService.gameMap = data.gameMap;
                this.gameDataService.characterList = data.characterList;
            },
        );
        this.gameDataService.socketClientService.on(
            SocketEvent.GameEnded,
            (data: { playerWon: Character; playerList: Character[]; gameStats: GameStats }) => {
                this.gameDataService.characterList = data.playerList;
                this.gameDataService.inCombat = false;
                this.gameDataService.gameStats = data.gameStats;
                this.drawEverythingBack();
                this.gameDataService.playerWon = data.playerWon;
            },
        );
        this.gameDataService.socketClientService.on(SocketEvent.EndGameTimerExpired, () => {
            this.goToStats();
        });
        this.gameDataService.socketClientService.on(SocketEvent.ItemsOnMapChanged, (data: { gameMap: GameMap; characterList: Character[] }) => {
            this.gameDataService.gameMap = data.gameMap;
            this.gameDataService.characterList = data.characterList;
        });
    }
}
