import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { Character } from '@app/interfaces/character';
import { Player } from '@app/interfaces/player';
import { ErrorService } from '@app/services/error/error.service';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';
import { UserService } from '@app/services/room-socket/user.service';
// import { ConfirmService } from '@app/services/confirm/confirm.service';

@Injectable({
    providedIn: 'root',
})
export class JoinPageService {
    private accessCode: string;
    constructor(
        public dialog: MatDialog,
        private roomSocketService: RoomSocketService,
        private errorService: ErrorService,
        private userService: UserService,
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
        const userId = this.userService.getUserId();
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
}
