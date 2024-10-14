import { Injectable } from '@angular/core';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { RoomSocketService } from '../room-socket/room-socket.service';
import { UserService } from '../room-socket/user.service';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class LoadingPageService {
    accessCode: string;
    isAdmin: boolean = false;
    players: Player[] = [];
    character: Character = history.state.character;;
    errorMessage: string | null ;
    adminErrorMessage: string | null = null;
    isLocked: boolean = false;
    selectedPlayer: Player | null;
    constructor(
        public roomSocketService: RoomSocketService,
        private userService: UserService,
        private router: Router,
      ) {}
    connect() {
        this.accessCode = history.state.accessCode;
        
    
        if (this.accessCode) {
          this.isAdmin = false; 
          if (!this.roomSocketService.isSocketAlive()) {
            this.roomSocketService.connect();
            this.configureBaseSocketFeatures();
            console.log(history.state.player);
            this.roomSocketService.send('joinRoom', { accessCode: this.accessCode, player: history.state.player });
          }
        } else {
        const player: Player = {
            id: this.userService.getUserId(),
            name: this.character.name,
            character: this.character,
            isAdmin: true,
            };
          this.isAdmin = true;
          if (!this.roomSocketService.isSocketAlive()) {
            this.roomSocketService.connect();
            this.configureBaseSocketFeatures();
            this.roomSocketService.send('createRoom', { maxPlayers: 6, player });
          }
          
        }
        
      }
      configureBaseSocketFeatures(){
        this.roomSocketService.on('roomCreated',(accessCode: string) => {
          if (!this.accessCode) {
            this.accessCode = accessCode;
          }
        });
        this.roomSocketService.on('playerJoined', (players: Player[]) => {
          this.players = players;
          this.players.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
        });
    
        this.roomSocketService.on('roomLocked',() => {
          this.isLocked = true;
        });
        
        this.roomSocketService.on('roomUnlocked',() => {
          this.isLocked = false;
        });
        
        this.roomSocketService.on('gameStarted',() => {
          this.router.navigate(['/game'], {
            state: { character: history.state.player, gameMap: history.state.gameMap },
          });
        });
        
        this.roomSocketService.on('roomDestroyed',(message: string) => {
          alert(message);
          this.router.navigate(['/']);
        });
        
        this.roomSocketService.on('playerLeft', (playerId: string) => {
          this.players = this.players.filter((p) => p.id !== playerId);
        });
        
        this.roomSocketService.on('kickPlayer', (playerId: string) => {
          this.players = this.players.filter((p) => p.id !== playerId);
        });
        
        this.roomSocketService.on('playerKicked',(message: string) => {
          alert(message);
          this.router.navigate(['/join']);
        });
        
        this.roomSocketService.on('actionFailed',(message: string) => {
          this.errorMessage = message;
        });
        
        this.roomSocketService.on('adminFailed',(message: string) => {
          this.adminErrorMessage = message;
        });

      }
      selectPlayer(player: Player): void {
        if (this.isAdmin && !player.isAdmin) {
          this.selectedPlayer = player;
        }
      }
    
      kickPlayer(){
        if (this.selectedPlayer) {
          this.roomSocketService.send("kickPlayer",{accessCode: this.accessCode, player: this.selectedPlayer.id});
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
          this.roomSocketService.disconnect();
      }
    
      lockRoom(): void {
        if (this.isLocked) {
          this.roomSocketService.send('unlockRoom', this.accessCode);
        } else {
          this.roomSocketService.send('lockRoom', this.accessCode);
        }
      }
    
      startGame(): void {
          this.roomSocketService.send('startGame', this.accessCode);
      }
    
      goBackToMenu(): void {
        this.disconnect();
        this.router.navigate(['/']);
      }
}