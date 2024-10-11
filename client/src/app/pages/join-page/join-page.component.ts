import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { UserService } from '@app/services/room-socket/user.service';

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
    private dialog: MatDialog,
    private userService: UserService
  ) {}

  async joinRoom(): Promise<void> {
    if (!this.accessCode.trim()) {
      alert('Please enter a valid game code.');
      return;
    }

    const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const userId = this.userService.getUserId();
        const character: Character = result.character;

        const player: Player = {
          id: userId,
          name: character.name,
          character: character,
          isAdmin: false,
        };

        this.router.navigate(['/loading'], {
          state: { character, player, accessCode: this.accessCode },
        });
      }
    });
  }

  goBackToMenu(): void {
    this.router.navigate(['/']);
  }
}
