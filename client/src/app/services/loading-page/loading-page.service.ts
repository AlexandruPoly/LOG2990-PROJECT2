import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Injectable({
    providedIn: 'root',
})
export class LoadingPageService {
    accessCode: string;
    isAdmin: boolean = false;
    players: Player[] = [];
    character: Character = history.state.character;
    errorMessage: string | null;
    adminErrorMessage: string | null = null;
    isLocked: boolean = false;
    selectedPlayer: Player | null;
    constructor(
        public socketClientService: SocketClientService,
        private router: Router,
    ) {}
    connect() {
        this.accessCode = history.state.accessCode;

        if (this.accessCode) {
            this.isAdmin = false;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
                this.configureBaseSocketFeatures();
                this.socketClientService.send('joinRoom', { accessCode: this.accessCode, player: history.state.player });
            }
        } else {
            const player: Player = {
                id: this.character.id,
                name: this.character.name,
                character: this.character,
                isAdmin: true,
            };
            this.isAdmin = true;
            if (!this.socketClientService.isSocketAlive()) {
                this.socketClientService.connect();
                this.configureBaseSocketFeatures();
                this.socketClientService.send('createRoom', { maxPlayers: 6, player });
            }
        }
    }
    configureBaseSocketFeatures() {
        this.socketClientService.on('roomCreated', (accessCode: string) => {
            this.accessCode = accessCode;
        });
        this.socketClientService.on('playerJoined', (players: Player[]) => {
            this.players = players;
            this.players.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
        });

        this.socketClientService.on('roomLocked', () => {
            this.isLocked = true;
        });

        this.socketClientService.on('roomUnlocked', () => {
            this.isLocked = false;
        });

        this.socketClientService.on('gameStarted', () => {
            this.router.navigate(['/game'], {
                state: { character: history.state.character, gameMap: history.state.gameMap },
            });
        });

        this.socketClientService.on('roomDestroyed', (message: string) => {
            this.errorMessage = message;
        });

        this.socketClientService.on('playerLeft', (playerId: string) => {
            this.players = this.players.filter((p) => p.id !== playerId);
        });

        this.socketClientService.on('kickPlayer', (playerId: string) => {
            this.players = this.players.filter((p) => p.id !== playerId);
        });

        this.socketClientService.on('playerKicked', (message: string) => {
            this.errorMessage = message;
        });

        this.socketClientService.on('adminFailed', (message: string) => {
            this.adminErrorMessage = message;
        });
    }
    selectPlayer(player: Player): void {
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

    clearError(): void {
        if (this.errorMessage) {
            this.errorMessage = null;
            this.router.navigate(['/join']);
        }
        if (this.adminErrorMessage) {
            this.adminErrorMessage = null;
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
        this.socketClientService.send('startGame', this.accessCode);
    }

    goBackToMenu(): void {
        this.disconnect();
        this.router.navigate(['/']);
    }
}
