import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';
import { UserService } from '@app/services/room-socket/user.service';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';

@Component({
  selector: 'app-join-page',
  standalone: true,
  templateUrl: './join-page.component.html',
  styleUrls: ['./join-page.component.scss'],
  imports: [CommonModule, FormsModule, StarsBackgroundComponent, EightBitButtonComponent],
})
export class JoinPageComponent {
  accessCode: string = '';

  constructor(
    private router: Router,
    private roomSocketService: RoomSocketService,
    private userService: UserService,
    private dialog: MatDialog
  ) {}

  async joinRoom(): Promise<void> {
    if (!this.accessCode.trim()) {
      alert('Please enter a valid game code.');
      return;
    }
    // Open the character creation dialog
    const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const userId = this.userService.getUserId();
        const character: Character = result.character; // Ensure consistent structure

        const player: Player = {
          id: userId,
          name: character.name, // Set the name directly from the character
          character: character,
          isAdmin: false,
        };

        console.log('Sending join request with data:', {
          accessCode: this.accessCode,
          player,
        });

        // Send the request to join the room with the provided character
        this.roomSocketService.joinRoom(this.accessCode, player);

        // Listen for successful join and navigate to the loading page
        this.roomSocketService.onPlayerJoined(() => {
          this.router.navigate(['/loading'], {
            state: { character, accessCode: this.accessCode },
          });
        });

        // Handle any join failures
        this.roomSocketService.onActionFailed((data) => {
          alert(data.message);
        });
      }
    });
  }

  goBackToMenu(): void {
    this.router.navigate(['/']);
  }
}
