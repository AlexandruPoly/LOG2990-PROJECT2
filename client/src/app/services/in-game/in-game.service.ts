import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GameMap } from '@app/interfaces/game-map';
import { DrawingService, Layer } from '@app/services/drawing/drawing.service';
import { CombatService } from '@app/services/in-game/combat/combat.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Coordinate } from '@common/coordinate';
import { ReachableTileInfo } from '@common/reachable-tile-info';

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
            this.startBreak();
            this.updatePlayerList();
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
                this.gameDataService.socketClientService.send(SocketEvent.actionClicked, {
                    accessCode: this.gameDataService.accessCode,
                    destination: coordinate,
                    character: this.gameDataService.playerCharacter,
                });
                this.gameDataService.isActionLeft = false;
            }
            this.gameDataService.isPerformingAction = false;
            this.drawEverythingBack();
        } else {
            if (this.gameDataService.isActivePlayer) {
                for (const possibleMove of this.gameDataService.possibleMoves) {
                    if (possibleMove.coordinate.x === coordinate.x && possibleMove.coordinate.y === coordinate.y) {
                        this.activeAnimation = true;
                        this.gameDataService.socketClientService.send(SocketEvent.PlayerMoved, {
                            accessCode: this.gameDataService.accessCode,
                            character: this.gameDataService.playerCharacter,
                            destination: coordinate,
                        });
                    }
                }
            }
        }
    }

    flee() {
        this.combatService.flee();
    }

    attack() {
        this.combatService.attack();
    }

    startBreak() {
        this.gameDataService.socketClientService.send(SocketEvent.StartBreak, this.gameDataService.accessCode);
        if (this.gameDataService.playerCharacter.id === this.gameDataService.activePlayerID) {
            this.updatePossibleMoves();
        }
    }

    startTurn() {
        if (this.gameDataService.activePlayerID === this.gameDataService.playerCharacter.id) {
            this.gameDataService.isActivePlayer = true;
            this.gameDataService.socketClientService.send(SocketEvent.StartTurn, this.gameDataService.accessCode);
        }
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

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.CountDownUpdate, (countDown: number) => {
            this.gameDataService.serverCountDown = countDown;
        });

        this.gameDataService.socketClientService.on(SocketEvent.BreakTimerExpired, () => {
            this.startTurn();
        });

        this.gameDataService.socketClientService.on(SocketEvent.TimerExpired, () => {
            if (this.gameDataService.isActivePlayer) this.endTurn();
        });

        this.gameDataService.socketClientService.on(SocketEvent.SetActivePlayer, (data: { activePlayerId: string; isBetweenTurns: boolean }) => {
            this.gameDataService.activePlayerID = data.activePlayerId;
            if (this.gameDataService.playerCharacter.id === data.activePlayerId) {
                this.gameDataService.isActionLeft = true;
                this.updatePossibleMoves();
            }
            this.gameDataService.isBetweenTurns = data.isBetweenTurns;
            this.updatePlayerList();
        });

        this.gameDataService.socketClientService.on(SocketEvent.EndTurn, () => {
            this.gameDataService.isActivePlayer = false;
            this.gameDataService.isPerformingAction = false;
        });

        this.gameDataService.socketClientService.on(SocketEvent.StartTurn, (isBetweenTurns: boolean) => {
            this.drawEverythingBack();
            this.gameDataService.isBetweenTurns = isBetweenTurns;
        });

        this.gameDataService.socketClientService.on(SocketEvent.PlayerList, (characterList: Character[]) => {
            this.gameDataService.playerCharacter = characterList.find(
                (character) => character.id === this.gameDataService.playerCharacter.id,
            ) as Character;
            this.gameDataService.characterList = characterList;
            this.drawEverythingBack();
        });
        this.gameDataService.socketClientService.on(SocketEvent.GetPossibleMoves, (possibleMoves: ReachableTileInfo[]) => {
            this.gameDataService.possibleMoves = possibleMoves;
            this.drawEverythingBack();
        });

        this.gameDataService.socketClientService.on(SocketEvent.PlayerMoved, () => {
            this.activeAnimation = false;
            this.updatePossibleMoves();
        });

        this.gameDataService.socketClientService.on(SocketEvent.possibleActions, (actionTab: Coordinate[]) => {
            this.gameDataService.possibleActionTab = actionTab;
        });

        this.gameDataService.socketClientService.on(SocketEvent.DoorAction, (data: { gameMap: GameMap }) => {
            this.gameDataService.gameMap = data.gameMap;
            if (this.gameDataService.playerCharacter.id === this.gameDataService.activePlayerID) {
                this.updatePossibleMoves();
            }
        });

        this.gameDataService.socketClientService.on(SocketEvent.CombatEnded, () => {
            if (this.gameDataService.playerCharacter.id === this.gameDataService.activePlayerID) {
                this.updatePossibleMoves();
            }
        });

        this.gameDataService.socketClientService.on(SocketEvent.PlayerLeft, (data: { exitedPlayers: Character[] }) => {
            this.gameDataService.exitedPlayers = data.exitedPlayers;
        });
        this.gameDataService.socketClientService.on(SocketEvent.GameEnded, (data: { playerWon: Character; playerList: Character[] }) => {
            this.gameDataService.characterList = data.playerList;
            this.gameDataService.inCombat = false;
            this.drawEverythingBack();
            this.gameDataService.playerWon = data.playerWon;
            this.gameDataService.socketClientService.send(SocketEvent.GameEnded, this.gameDataService.accessCode);
        });
        this.gameDataService.socketClientService.on(SocketEvent.EndGameTimerExpired, () => {
            this.router.navigate(['/']);
        });
    }

    private updatePlayerList() {
        this.gameDataService.socketClientService.send(SocketEvent.PlayerList, this.gameDataService.accessCode);
        this.drawEverythingBack();
    }

    private updatePossibleMoves() {
        this.gameDataService.socketClientService.send(SocketEvent.GetPossibleMoves, {
            accessCode: this.gameDataService.accessCode,
            character: this.gameDataService.playerCharacter,
            isActionLeft: this.gameDataService.isActionLeft,
        });
        this.drawEverythingBack();
    }
}
