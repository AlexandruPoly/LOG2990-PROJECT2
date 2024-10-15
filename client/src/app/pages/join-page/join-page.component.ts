import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';
import { JoinPageService } from '@app/services/join-page/join-page.service';
import { RoomSocketService } from '@app/services/room-socket/room-socket.service';

@Component({
    selector: 'app-join-page',
    standalone: true,
    templateUrl: './join-page.component.html',
    styleUrls: ['./join-page.component.scss'],
    imports: [
        CommonModule,
        StarsBackgroundComponent,
        EightBitButtonComponent,
        ReturnButtonComponent,
        ErrorBoxComponent,
        CharacterCreationDialogComponent,
    ],
})
export class JoinPageComponent {
    roomSocketService: RoomSocketService;
    constructor(private joinPageService: JoinPageService) {}

    createCharacter(): void {
        this.joinPageService.createCharacter();
    }

    onEnter(event: KeyboardEvent): void {
        if (event.key === 'Enter') {
            this.createCharacter();
            // this.submitAccessCode();
        }
    }

    async joinRoom(): Promise<void> {
        this.roomSocketService.connect();
        this.roomSocketService.send('isRoomJoinable', this.accessCode, (data: { success: boolean; reason: string }) => {
            if (data.success) {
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
                    this.roomSocketService.disconnect();
                });
            } else {
                this.roomSocketService.disconnect();
                this.errorMessage = data.reason;
            }
        });
    }
}
