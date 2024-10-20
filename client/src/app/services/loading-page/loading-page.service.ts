import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { ErrorService } from '@app/services/error/error.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import pako from 'pako';
import { MAP_BIG_SPAWN_POINT, MAP_MEDIUM_SPAWN_POINT, MAP_SMALL_SPAWN_POINT, SpawnPointNumber } from 'src/const/const-game-map';

@Injectable({
    providedIn: 'root',
})
export class LoadingPageService {
    accessCode: string;
    isAdmin: boolean = false;
    characterList: Character[] = [];
    character: Character = history.state.character;
    isLocked: boolean = false;
    selectedPlayer: Character | null;
    gameMap: GameMap;
    constructor(
        public socketClientService: SocketClientService,
        private router: Router,
        private errorMessageService: ErrorService,
    ) {}

    connect() {
        this.accessCode = history.state.accessCode;

        if (this.accessCode) {
            this.isAdmin = false;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();
<<<<<<< HEAD
            this.socketClientService.send('joinRoom', { accessCode: this.accessCode, player: history.state.player });
=======
            this.socketClientService.send('gameViewInit', {});
            this.socketClientService.send('joinRoom', { accessCode: this.accessCode, character: this.character });
>>>>>>> 1af8684fe4b8fc7b328d03ce728c184648b6f25c
        } else {
            const character: Character = this.character;
            character.isAdmin = true;
            this.isAdmin = true;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
            }
            this.configureBaseSocketFeatures();
<<<<<<< HEAD
            this.socketClientService.send('createRoom', { maxPlayers: 6, player });
=======
            this.socketClientService.send('gameViewInit', { gameMap: history.state.gameMap });
            this.socketClientService.send('createRoom', { maxPlayers: this.nbPlayers(), character });
>>>>>>> 1af8684fe4b8fc7b328d03ce728c184648b6f25c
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
                state: { character: history.state.character, gameMap: this.gameMap, characterList: this.characterList },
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
    }

    lockRoom(): void {
        if (this.isLocked) {
            this.socketClientService.send('unlockRoom', this.accessCode);
        } else {
            this.socketClientService.send('lockRoom', this.accessCode);
        }
    }

    startGame(): void {
        const gameMap = history.state.gameMap;
        const compressedData = pako.deflate(JSON.stringify({ accessCode: this.accessCode, gameMap }));
        this.socketClientService.send('startGame', compressedData);
    }

    goBackToMenu(): void {
        this.disconnect();
        this.router.navigate(['/']);
    }

    private nbPlayers(): number {
        const gameMap = history.state.gameMap;
        switch (gameMap.mapSize) {
            case SpawnPointNumber.SmallSpawnPointNum:
                return MAP_SMALL_SPAWN_POINT;
            case SpawnPointNumber.MediumSpawnPointNum:
                return MAP_MEDIUM_SPAWN_POINT;
            case SpawnPointNumber.BigSpawnPointNum:
                return MAP_BIG_SPAWN_POINT;
            default:
                return MAP_SMALL_SPAWN_POINT;
        }
    }
}
