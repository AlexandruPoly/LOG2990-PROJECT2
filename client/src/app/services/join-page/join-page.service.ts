import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { Character } from '@app/interfaces/character';
import { ErrorService } from '@app/services/error/error.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';

@Injectable({
    providedIn: 'root',
})
export class JoinPageService {
    private accessCode: string;
    constructor(
        public dialog: MatDialog,
        private roomSocketService: SocketClientService,
        private errorService: ErrorService,
        private router: Router,
    ) {}

    async joinRoom(accessCode: string): Promise<boolean> {
        return new Promise((resolve) => {
            this.roomSocketService.connect();
            this.roomSocketService.send('isRoomJoinable', accessCode, (data: { success: boolean; reason: string }) => {
                if (data.success) {
                    this.accessCode = accessCode;
                    resolve(true);
                } else {
                    this.roomSocketService.disconnect();
                    this.errorService.errorMessage.set(data.reason);
                    resolve(false);
                }
            });
        });
    }

    async createCharacter(): Promise<void> {
        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);
        dialogRef.afterClosed().subscribe(async (result) => {
            this.goToLoadingPage(result);
        });
    }

    goToLoadingPage(result: { character: Character }) {
        const character: Character = result.character;
        character.isAdmin = false;
        this.router.navigate(['/loading'], {
            state: { character, accessCode: this.accessCode },
        });
        this.roomSocketService.disconnect();
    }
}
