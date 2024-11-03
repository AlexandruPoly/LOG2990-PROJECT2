import { Injectable } from '@angular/core';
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
        private gameDataService: GameDataService,
        private drawingService: DrawingService,
        private combatService: CombatService,
    ) {}

    initialize() {
        this.configureBaseSocketFeatures();
        this.combatService.initialize();
        if (this.gameDataService.playerCharacter.isAdmin) this.startBreak();
        this.updatePlayerList();
    }

    drawEverythingBack() {
        this.drawingService.clearCanvas(Layer.BACK);
        if (this.gameDataService.isActivePlayer && !this.activeAnimation) {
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
        if (!this.activeAnimation) {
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
        if (this.gameDataService.isActivePlayer) {
            for (const possibleMove of this.gameDataService.possibleMoves) {
                if (possibleMove.coordinate.x === coordinate.x && possibleMove.coordinate.y === coordinate.y) {
                    this.activeAnimation = true;
                    this.drawingService.clearCanvas(Layer.FRONT);
                    this.gameDataService.socketClientService.send(SocketEvent.PlayerMoved, {
                        accessCode: this.gameDataService.accessCode,
                        character: this.gameDataService.playerCharacter,
                        destination: coordinate,
                    });
                }
            }
        }
    }

    startCombat(opponentCharacter: Character) {
        this.gameDataService.isActivePlayer = false;
        this.combatService.startCombat(this.gameDataService.accessCode, this.gameDataService.playerCharacter, opponentCharacter);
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
        if (this.gameDataService.isActivePlayer) this.gameDataService.socketClientService.send(SocketEvent.EndTurn, this.gameDataService.accessCode);
    }

    forfeitGame() {
        this.gameDataService.showForfeitConfirm = true;
    }

    cancelForfeit() {
        this.gameDataService.showForfeitConfirm = false;
    }

    configureBaseSocketFeatures() {
        this.gameDataService.socketClientService.on(SocketEvent.CountDownUpdate, (countDown: number) => {
            this.gameDataService.serverCountDown = countDown;
        });
        
        this.gameDataService.socketClientService.on(SocketEvent.BreakTimerExpired, () => {
            this.startTurn();
        });

        this.gameDataService.socketClientService.on(SocketEvent.TimerExpired, () => {
            this.endTurn();
        });

        this.gameDataService.socketClientService.on(SocketEvent.EndTurn, () => {
            this.gameDataService.isActivePlayer = false;
        });

        this.gameDataService.socketClientService.on(SocketEvent.StartTurn, () => {
            if (this.gameDataService.activePlayerID === this.gameDataService.playerCharacter.id) this.gameDataService.isActivePlayer = true;
            this.drawEverythingBack();
        });

        this.gameDataService.socketClientService.on(SocketEvent.SetActivePlayer, (activePlayerID: string) => {
            this.gameDataService.activePlayerID = activePlayerID;
            if (this.gameDataService.playerCharacter.id === activePlayerID) {
                this.updatePossibleMoves();
            }
            this.updatePlayerList();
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

        this.gameDataService.socketClientService.on(SocketEvent.ExitedPlayersUpdated, (exitedPlayers: Character[]) => {
            this.gameDataService.setExitedPlayers(exitedPlayers);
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
        });
        this.drawEverythingBack();
    }
}
