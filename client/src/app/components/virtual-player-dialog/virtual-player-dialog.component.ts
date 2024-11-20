import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { MOCK_EMPTY_PLAYER_STAT } from '@app/mocks/mock-character';
import { ErrorService } from '@app/services/error/error.service';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { Skin } from '@common/skin';
import { CharacterCreationError } from 'src/const/const-validation';
import { v4 as uuidv4 } from 'uuid';
@Component({
    selector: 'app-game-dialog',
    standalone: true,
    templateUrl: './virtual-player-dialog.component.html',
    styleUrls: ['./virtual-player-dialog.component.scss'],
    imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent, MatTooltip],
})
export class VirtualPlayerCreationDialogComponent {
    characterName: string = '';
    selectedSkin: Skin | null = null;
    virtualType: string = '';
    bonus: string = '';
    d6Attribute: string = 'defense';
    d4Attribute: string = 'damage';
    attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4,
    };
    character: Character;

    constructor(
        public dialogRef: MatDialogRef<VirtualPlayerCreationDialogComponent>,
        private errorService: ErrorService,
    ) {}

    selectVirtualType(virtualType: string): void {
        this.virtualType = virtualType;
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        const errorList = '';

        if (errorList) {
            this.errorService.showError(CharacterCreationError.Error + errorList);
            return;
        }

        this.character = {
            name: this.characterName,
            id: uuidv4(),
            skin: this.selectedSkin as Skin,
            maxHealth: this.attributes.health,
            health: this.attributes.health,
            speed: this.attributes.speed,
            defense: this.attributes.defense,
            damage: this.attributes.damage,
            d6Attribute: this.d6Attribute,
            d4Attribute: this.d4Attribute,
            isAdmin: false,
            fleeAttemptRemaining: N_FLEE_ATTEMPT,
            movementLeft: this.attributes.speed,
            actionsLeft: 1,
            isVirtual: true,
            playerStat: MOCK_EMPTY_PLAYER_STAT,
            virtualType: this.virtualType,
            inventory: [],
        };

        this.dialogRef.close({ character: this.character });
    }
}
