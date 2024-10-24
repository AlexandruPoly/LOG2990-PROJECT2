import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { ErrorService } from '@app/services/error/error.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import pako from 'pako';
import { MAP_SMALL_SPAWN_POINT, MapSize, SpawnPointNumber } from 'src/const/const-game-map';
import { ChatAndLogsSocketService } from '../room-socket/chat-and-logs-socket.service';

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
    ) {}

    connect() {
        this.accessCode = history.state.accessCode;
        const gameMap = history.state.gameMap;
        this.character = history.state.character;
        const compressedData = pako.deflate(JSON.stringify({ gameMap }));

        if (this.accessCode) {
            this.isAdmin = false;
            this.gameMap = history.state.gameMap;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();
            this.socketClientService.send('gameViewInit', null);
            this.socketClientService.send('joinRoom', { accessCode: this.accessCode, character: this.character });
        } else {
            this.character.isAdmin = true;
            this.isAdmin = true;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();
            this.socketClientService.send('gameViewInit', compressedData);
            this.socketClientService.send('createRoom', { maxPlayers: this.nbPlayers(), character: this.character });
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
            console.log('game started', this.gameMap);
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
        this.socketClientService.on('gameViewInitialized', (compressedData: Uint8Array) => {
            console.log('gameViewInit');
            const decompressedData = pako.inflate(compressedData, { to: 'string' });
            const data = JSON.parse(decompressedData);
            this.gameMap = data.gameMap;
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
        console.log('disconnect loading');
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

    private nbPlayers(): number {
        const gameMap = history.state.gameMap;
        switch (gameMap.mapSize) {
            case MapSize.SmallSizeMap:
                return SpawnPointNumber.SmallSpawnPointNum;
            case MapSize.MediumSizeMap:
                return SpawnPointNumber.MediumSpawnPointNum;
            case MapSize.BigSizeMap:
                return SpawnPointNumber.BigSpawnPointNum;
            default:
                return MAP_SMALL_SPAWN_POINT;
        }
    }
}
