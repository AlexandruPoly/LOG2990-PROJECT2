import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChatAndLogsComponent } from '@app/components/chat-and-logs/chat-and-logs.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';
import { UserService } from '@app/services/room-socket/user.service';

@Component({
  selector: 'app-loading-page',
  standalone: true,
  templateUrl: './loading-page.component.html',
  styleUrls: ['./loading-page.component.scss'],
  imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent, ErrorBoxComponent ,ChatAndLogsComponent],
})
export class LoadingPageComponent implements OnInit, OnDestroy {
  accessCode: string = '';
  isAdmin: boolean = false;
  players: Player[] = [];
  errorMessage: string | null ;
  adminErrorMessage: string | null = null;
  isLocked: boolean = false;
  selectedPlayer: Player | null;

  constructor(
    private router: Router,
    private roomSocketService: RoomSocketService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    const organizerId = this.userService.getUserId();
    const character: Character = history.state.character;
    const accessCodeFromState = history.state.accessCode;
    const maxPlayers = 2;

    if (!character) {
      alert('Character data is missing. Please create a character first.');
      this.router.navigate(['/creation']);
      return;
    }

    const player: Player = {
      id: organizerId,
      name: character.name,
      character: character,
      isAdmin: false, 
    };

    if (accessCodeFromState) {
      const playerJoin: Player = history.state.player;
      this.accessCode = accessCodeFromState;
      this.isAdmin = false; 
      this.roomSocketService.joinRoom(this.accessCode, playerJoin);
    } else {
      this.isAdmin = true;
      this.userService.setAdmin(true);
      player.isAdmin = true;
      this.roomSocketService.createRoom(organizerId, maxPlayers, player);
    }

    this.roomSocketService.onRoomCreated((data) => {
      if (!this.accessCode) {
        this.accessCode = data.accessCode;
      }
    });

    this.roomSocketService.onPlayerJoined((data) => {
      console.log('Received player list update:', data.players);
      this.players = data.players;
      this.players.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
    });

    this.roomSocketService.onRoomLocked((data) => {
      console.log(data.message);
      this.isLocked = true;
    });

    this.roomSocketService.onRoomUnlocked((data) => {
      console.log(data.message);
      this.isLocked = false;
    });

    this.roomSocketService.onGameStarted((data) => {
      this.router.navigate(['/game']);
    });

    this.roomSocketService.onRoomDestroyed((data) => {
      alert(data.message);
      this.router.navigate(['/']);
    });

    this.roomSocketService.onPlayerLeft((data) => {
      this.players = this.players.filter((p) => p.id !== data.playerId);
    });

    this.roomSocketService.onPlayerKicked((data) => {
      this.players = this.players.filter((p) => p.id !== data.playerId);
    });

    this.roomSocketService.onKicked((data) => {
      alert(data.message);
      this.router.navigate(['/join']);
    });

    this.roomSocketService.onActionFailed((data) => {
      this.errorMessage = data.message;
    });

    this.roomSocketService.onAdminFailed((data) => {
      this.adminErrorMessage = data.message;
    });
  }

  selectPlayer(player: Player): void {
    if (this.isAdmin && !player.isAdmin) {
      this.selectedPlayer = player;
    }
  }

  kickPlayer(): void {
    if (this.isAdmin && this.selectedPlayer) {
      this.roomSocketService.kickPlayer(this.accessCode, this.selectedPlayer.id);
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

  ngOnDestroy(): void {
    this.roomSocketService.disconnect();
    this.roomSocketService.onPlayerJoined(() => {});
  }

  lockRoom(): void {
    if (this.isAdmin) {
      if (this.isLocked) {
        this.roomSocketService.unlockRoom(this.accessCode);
      } else {
        this.roomSocketService.lockRoom(this.accessCode);
      }
    }
  }

  startGame(): void {
    if (this.isAdmin) {
      this.roomSocketService.startGame(this.accessCode);
    }
  }

  goBackToMenu(): void {
    this.roomSocketService.disconnect();
    this.router.navigate(['/']);
  }
}
