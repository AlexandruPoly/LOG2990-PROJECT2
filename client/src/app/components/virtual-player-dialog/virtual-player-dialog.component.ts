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
import { ErrorService } from '@app/services/error/error.service';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { Skin } from '@common/skin';
import { SKIN_LIST } from 'src/const/const-skins';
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
    skins = SKIN_LIST;
    character: Character;

    constructor(
        public dialogRef: MatDialogRef<VirtualPlayerCreationDialogComponent>,
        private errorService: ErrorService,
    ) {}

    selectSkin(skin: Skin): void {
        this.selectedSkin = skin;
    }

    selectVirtualType(virtualType: string): void {
        this.virtualType = virtualType;
    }

    randomBonus(): void {
        const bonusOptions = ['health', 'speed'];
        this.bonus = bonusOptions[Math.floor(Math.random() * bonusOptions.length)];
    
        if (this.bonus === 'health') {
            this.attributes.health = 6;
            this.attributes.speed = 4;
        } else {
            this.attributes.speed = 6;
            this.attributes.health = 4;
        }
    }

    randomAttributeDice(): void {
        const attributes = ['defense', 'damage', 'health', 'speed'];
        
        do {
            this.d6Attribute = attributes[Math.floor(Math.random() * attributes.length)];
            this.d4Attribute = attributes[Math.floor(Math.random() * attributes.length)];
        } while (this.d6Attribute === this.d4Attribute);
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        let errorList = '';

        if (!this.characterName.trim() || /\s/.test(this.characterName)) {
            errorList += CharacterCreationError.Name;
        }

        if (!this.selectedSkin) {
            errorList += CharacterCreationError.Skin;
        }

        if (errorList) {
            this.errorService.showError(CharacterCreationError.Error + errorList);
            return;
        }

        this.randomBonus();
        this.randomAttributeDice();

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
            gamesWon: 0,
            fleeAttemptRemaining: N_FLEE_ATTEMPT,
            movementLeft: this.attributes.speed,
            actionsLeft: 1,
            isVirtual: true,
            VirtualType: this.virtualType,
        };

        this.dialogRef.close({ character: this.character });
    }
}
