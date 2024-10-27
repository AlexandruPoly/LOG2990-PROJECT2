import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { ErrorService } from '@app/services/error/error.service';
import { ItemService } from '@app/services/item/item.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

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
    gameMap: GameMap;
    constructor(
        public socketClientService: SocketClientService,
        private router: Router,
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
            this.socketClientService.send('gameViewInit', null);
            this.socketClientService.send('joinRoom', { accessCode: this.accessCode, character: this.character });
        } else {
            this.gameMap = history.state.gameMap;
            this.gameMap.mapImage = '';
            this.character.isAdmin = true;
            this.isAdmin = true;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();
            this.socketClientService.send('gameViewInit', this.gameMap);
            this.socketClientService.send('createRoom', {
                maxPlayers: this.itemService.getSpawnPointAndItemNumber(this.gameMap.mapSize),
                character: this.character,
            });
        }
    }
    configureBaseSocketFeatures() {
        this.socketClientService.on('roomCreated', (accessCode: string) => {
            this.accessCode = accessCode;
        });
        this.socketClientService.on('playerJoined', (players: Character[]) => {
            this.characterList = players;
            this.characterList.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
        });

        this.socketClientService.on('roomLocked', () => {
            this.isLocked = true;
        });

        this.socketClientService.on('roomUnlocked', () => {
            this.isLocked = false;
        });

        this.socketClientService.on('gameStarted', () => {
            this.router.navigate(['/game'], {
                state: { character: this.character, gameMap: this.gameMap, characterList: this.characterList, accessCode: this.accessCode },
            });
        });

        this.socketClientService.on('roomDestroyed', (message: string) => {
            this.router.navigate(['/join']);
            this.errorMessageService.showError(message);
        });

        this.socketClientService.on('playerLeft', (playerId: string) => {
            this.characterList = this.characterList.filter((p) => p.id !== playerId);
        });

        this.socketClientService.on('kickPlayer', (playerId: string) => {
            this.characterList = this.characterList.filter((p) => p.id !== playerId);
        });

        this.socketClientService.on('playerKicked', (message: string) => {
            this.router.navigate(['/join']);
            this.errorMessageService.showError(message);
        });

        this.socketClientService.on('adminFailed', (message: string) => {
            this.errorMessageService.showError(message);
        });
        this.socketClientService.on('gameViewInitialized', (gameMap: GameMap) => {
            this.gameMap = gameMap;
        });
    }
    selectPlayer(player: Character): void {
        if (this.isAdmin && !player.isAdmin) {
            this.selectedPlayer = player;
        }
    }

    kickPlayer() {
        if (this.selectedPlayer) {
            this.socketClientService.send('kickPlayer', { accessCode: this.accessCode, playerId: this.selectedPlayer.id });
            this.selectedPlayer = null;
        }
    }

    disconnect(): void {
        this.socketClientService.disconnect();
        this.chatAndLogsService.disconnect();
    }

    lockRoom(): void {
        if (this.isLocked) {
            this.socketClientService.send('unlockRoom', this.accessCode);
        } else {
            this.socketClientService.send('lockRoom', this.accessCode);
        }
    }

    startGame(): void {
        this.socketClientService.send('startGame', this.accessCode);
    }

    goBackToMenu(): void {
        this.disconnect();
        this.router.navigate(['/']);
    }
}
