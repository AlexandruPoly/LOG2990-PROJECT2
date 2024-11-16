import { Injectable, signal, WritableSignal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { ErrorService } from '@app/services/error/error.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { SKIN_LIST } from '@common/const-skins';
import { Skin } from '@common/skin';

@Injectable({
    providedIn: 'root',
})
export class JoinPageService {
    skins: WritableSignal<Skin[]> = signal(SKIN_LIST);
    selectedSkin: Skin | null = null;
    private accessCode: string;

    constructor(
        public dialog: MatDialog,
        private socketClientService: SocketClientService,
        private errorService: ErrorService,
        private router: Router,
    ) {}

    async joinRoom(accessCode: string): Promise<boolean> {
        this.socketClientService.connect();
        this.configureSkinsSocketFeature();
        return this.isRoomJoinable(accessCode);
    }

    async isRoomJoinable(accessCode: string): Promise<boolean> {
        return new Promise((resolve) => {
            this.socketClientService.send(SocketEvent.IsRoomJoinable, accessCode, (data: { success: boolean; reason: string }) => {
                if (data.success) {
                    this.accessCode = accessCode;
                    resolve(true);
                } else {
                    this.socketClientService.disconnect();
                    this.errorService.errorMessage.set(data.reason);
                    resolve(false);
                }
            });
        });
    }

    async createCharacter(): Promise<void> {
        const dialogRef = this.dialog.open(CharacterCreationDialogComponent);

        dialogRef.backdropClick().subscribe(() => {
            dialogRef.close({ skin: this.selectedSkin });
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result.character && (await this.isRoomJoinable(this.accessCode))) {
                this.goToLoadingPage(result);
                this.updateSkins(result.character.skin, null);
            } else {
                this.updateSkins(null, result.skin);
            }
            this.socketClientService.disconnect();
        });
    }

    updateSkins(newSkin: Skin | null, oldSkin: Skin | null) {
        if (this.accessCode) {
            this.selectedSkin = newSkin;
            this.socketClientService.send(
                SocketEvent.SkinSelected,
                { accessCode: this.accessCode, newSkin, oldSkin },
                (data: { success: boolean; reason: string }) => {
                    if (!data.success) {
                        this.socketClientService.disconnect();
                        this.errorService.errorMessage.set(data.reason);
                    }
                },
            );
        }
    }

    configureSkinsSocketFeature() {
        this.socketClientService.on(SocketEvent.SkinSelected, (skins: Skin[]) => {
            this.skins.set(skins);
        });
    }

    goToLoadingPage(result: { character: Character }) {
        this.router.navigate(['/loading'], {
            state: { character: result.character, accessCode: this.accessCode },
        });
        this.socketClientService.disconnect();
    }
}
