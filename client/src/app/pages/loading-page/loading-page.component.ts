import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';
import { UserService } from '@app/services/room-socket/user.service';
import { Player } from '@app/interfaces/player';
import { Character } from '@app/interfaces/character';

@Component({
  selector: 'app-loading-page',
  standalone: true,
  templateUrl: './loading-page.component.html',
  styleUrls: ['./loading-page.component.scss'],
  imports: [CommonModule, StarsBackgroundComponent, EightBitButtonComponent],
})
export class LoadingPageComponent implements OnInit, OnDestroy {
  accessCode: string = '';
  isAdmin: boolean = false;
  players: Player[] = [];

  constructor(
    private router: Router,
    private roomSocketService: RoomSocketService,
    private userService: UserService,
  ) {}

  ngOnInit(): void {
    const organizerId = this.userService.getUserId();
    const character: Character = history.state.character;
    const accessCodeFromState = history.state.accessCode;
    const maxPlayers = 4;

    if (!character) {
      alert('Character data is missing. Please create a character first.');
      this.router.navigate(['/creation']);
      return;
    }

    const player: Player = {
      id: organizerId,
      name: character.name,
      character: character,
      isAdmin: false, // Default to false; set to true if creating room
    };

    // Check if the user is creating a room or joining an existing one
    if (accessCodeFromState) {
      // Joining an existing room
      this.accessCode = accessCodeFromState;
      this.isAdmin = false; // Not an admin when joining an existing room
      this.roomSocketService.joinRoom(this.accessCode, player);
    } else {
      // Creating a new room
      this.isAdmin = true;
      this.userService.setAdmin(true);
      player.isAdmin = true;
      this.roomSocketService.createRoom(organizerId, maxPlayers, player);
    }

    this.roomSocketService.onRoomCreated((data) => {
      if (!this.accessCode) {
        this.accessCode = data.accessCode; // Set the access code if the room was just created
      }
    });

    this.roomSocketService.onPlayerJoined((data) => {
      console.log('Received player list update:', data.players);
      this.players = data.players;
      this.players.sort((a, b) => (b.isAdmin ? 1 : 0) - (a.isAdmin ? 1 : 0));
    });

    this.roomSocketService.onRoomLocked((data) => {
      console.log(data.message);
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
  }

  ngOnDestroy(): void {
    this.roomSocketService.disconnect();
    this.roomSocketService.onPlayerJoined(() => {});
  }

  lockRoom(): void {
    if (this.isAdmin) {
      this.roomSocketService.lockRoom(this.accessCode);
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
