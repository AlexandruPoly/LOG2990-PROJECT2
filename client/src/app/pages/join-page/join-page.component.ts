import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Component({
    selector: 'app-join-page',
    standalone: true,
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    imports: [CommonModule, FormsModule, StarsBackgroundComponent, EightBitButtonComponent, ErrorBoxComponent],
})
export class JoinPageComponent {
    accessCode: string = '';
    errorMessage: string = '';
    constructor(
        private router: Router,
        private dialog: MatDialog,
        public socketClientService: SocketClientService,
    ) {}

    async joinRoom(): Promise<void> {
        if (!this.socketClientService.isSocketAlive()) this.socketClientService.connect();
        this.socketClientService.send('isRoomJoinable', this.accessCode, (data: { success: boolean; reason: string }) => {
            if (data.success) {
                const dialogRef = this.dialog.open(CharacterCreationDialogComponent);
                dialogRef.afterClosed().subscribe((result) => {
                    if (result) {
                        const userId = result.character.id;
                        const character: Character = result.character;
                        const player: Player = {
                            id: userId,
                            name: character.name,
                            character,
                            isAdmin: false,
                        };
                        this.router.navigate(['/loading'], {
                            state: { character, player, accessCode: this.accessCode },
                        });
                    }
                    this.socketClientService.disconnect();
                });
            } else {
                this.socketClientService.disconnect();
                this.errorMessage = data.reason;
            }
        });
    }
    clearErrorMessage(): void {
        this.errorMessage = '';
    }
    goBackToMenu(): void {
        this.router.navigate(['/']);
    }
}
