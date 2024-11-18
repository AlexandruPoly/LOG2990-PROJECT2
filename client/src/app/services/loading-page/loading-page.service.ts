import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { VirtualPlayerCreationDialogComponent } from '@app/components/virtual-player-dialog/virtual-player-dialog.component';
import { GameMap } from '@app/interfaces/game-map';
import { ErrorService } from '@app/services/error/error.service';
import { ItemService } from '@app/services/item/item.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';

@Injectable({
    providedIn: 'root',
})
export class LoadingPageService {
    accessCode: string;
    isAdmin: boolean = false;
    characterList: Character[] = [];
    character: Character;
    isLocked: boolean = false;
    selectedPlayer: Character | null;
    maxPlayers: number;
    gameMap: GameMap;

    // disabled max-param rule for this constructor because of router and dialog dependencies
    // eslint-disable-next-line max-params
    constructor(
        public socketClientService: SocketClientService,
        private router: Router,
        private dialog: MatDialog,
        private errorMessageService: ErrorService,
        private chatAndLogsService: ChatAndLogsSocketService,
        private itemService: ItemService,
    ) {}

    connect() {
        this.accessCode = history.state.accessCode;
        this.character = history.state.character;
        if (this.accessCode) {
            this.isAdmin = false;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();
            this.socketClientService.send(SocketEvent.GameMapInit, { accessCode: this.accessCode });
            this.socketClientService.send(SocketEvent.JoinRoom, { accessCode: this.accessCode, character: this.character });
        } else {
            this.gameMap = history.state.gameMap;
            this.maxPlayers = this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize);
            this.gameMap.mapImage = '';
            this.character.isAdmin = true;
            this.isAdmin = true;
            this.isLocked = false;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();

            this.socketClientService.send(SocketEvent.CreateRoom, {
                maxPlayers: this.maxPlayers,
                character: this.character,
            });
        }
    }
    configureBaseSocketFeatures() {
        this.socketClientService.on(SocketEvent.RoomCreated, (accessCode: string) => {
            this.accessCode = accessCode;
            this.socketClientService.send(SocketEvent.GameMapInit, { gameMap: this.gameMap, accessCode: this.accessCode, maxItems: this.maxPlayers });
        });

        this.socketClientService.on(SocketEvent.PlayerJoined, (players: Character[]) => {
            this.characterList = players;
            this.character = this.characterList.find((p) => p.id === this.character.id) as Character;
            this.characterList.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
            if (this.characterList.length === this.maxPlayers && !this.isLocked) {
                this.lockRoom();
            }
        });

        this.socketClientService.on(SocketEvent.RoomLocked, () => {
            this.isLocked = true;
        });

        this.socketClientService.on(SocketEvent.RoomUnlocked, () => {
            this.isLocked = false;
        });

        this.socketClientService.on(SocketEvent.GameStarted, (data: { playerList: Character[]; gameMap: GameMap }) => {
            this.characterList = data.playerList;
            this.gameMap = data.gameMap;
            this.router.navigate(['/game'], {
                state: { character: this.character, gameMap: this.gameMap, characterList: this.characterList, accessCode: this.accessCode },
            });
        });

        this.socketClientService.on(SocketEvent.RoomDestroyed, (message: string) => {
            this.router.navigate(['/join']);
            this.errorMessageService.showError(message);
        });

        this.socketClientService.on(SocketEvent.PlayerLeft, (data: { playerId: string }) => {
            this.characterList = this.characterList.filter((p) => p.id !== data.playerId);
        });

        this.socketClientService.on(SocketEvent.KickPlayer, (playerId: string) => {
            this.characterList = this.characterList.filter((p) => p.id !== playerId);
        });

        this.socketClientService.on(SocketEvent.PlayerKicked, (message: string) => {
            this.router.navigate(['/join']);
            this.errorMessageService.showError(message);
        });

        this.socketClientService.on(SocketEvent.AdminFailed, (message: string) => {
            this.errorMessageService.showError(message);
        });
        this.socketClientService.on(SocketEvent.GameMapInitialized, (gameMap: GameMap) => {
            this.gameMap = gameMap;
            if (!this.isAdmin) {
                this.maxPlayers = this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize);
            }
        });
    }
    selectPlayer(player: Character): void {
        if (this.isAdmin && !player.isAdmin) {
            this.selectedPlayer = player;
        }
    }

    kickPlayer() {
        if (this.selectedPlayer) {
            this.socketClientService.send(SocketEvent.KickPlayer, { accessCode: this.accessCode, playerId: this.selectedPlayer.id });
            this.selectedPlayer = null;
        }
    }

    disconnect(): void {
        console.log('disconnecting from loading page');
        this.socketClientService.disconnect();
        this.chatAndLogsService.disconnect();
        this.isLocked = false;
    }

    lockRoom(): void {
        if (this.isLocked) {
            this.socketClientService.send(SocketEvent.UnlockRoom, this.accessCode);
        } else {
            this.socketClientService.send(SocketEvent.LockRoom, this.accessCode);
        }
    }

    startGame(): void {
        this.socketClientService.send(SocketEvent.StartGame, this.accessCode);
    }

    addVirtualPlayer(): void {
        const dialogRef = this.dialog.open(VirtualPlayerCreationDialogComponent);
        dialogRef.afterClosed().subscribe(async (result) => {
            if (result) {
                this.socketClientService.send(SocketEvent.JoinRoom, { accessCode: this.accessCode, character: result.character });
            }
        });
    }
}
