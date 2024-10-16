import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { Skin } from '@app/interfaces/skin';
import { CharacterService } from '@app/services/character/character.service';
import { Character } from '@app/interfaces/character';

@Component({
    selector: 'app-game-dialog',
    standalone: true,
    templateUrl: './character-creation-dialog.component.html',
    styleUrls: ['./character-creation-dialog.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        EightBitButtonComponent,
        ErrorBoxComponent,
        MatTooltip,
    ],
})
export class CharacterCreationDialogComponent {
    skins = inject(CharacterService).skins;
    showErrorBox: boolean = false;

    errorMessage: string;

    playerName: string = '';
    selectedSkin: Skin | null = null;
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
        public dialogRef: MatDialogRef<CharacterCreationDialogComponent>,
        private characterService: CharacterService,
    ) {}

    selectSkin(skin: Skin): void {
        this.selectedSkin = skin;
    }

    selectBonus(bonus: string): void {
        if (this.bonus === bonus) {
            return;
        }

        this.bonus = bonus;

        if (this.bonus === 'health') {
            this.attributes.health = 6;
            this.attributes.speed = 4;
        } else {
            this.attributes.speed = 6;
            this.attributes.health = 4;
        }
    }

    changeAttributeDice(attribute: string): void {
        if (attribute === this.d6Attribute) {
            this.d6Attribute = this.d4Attribute;
            this.d4Attribute = attribute;
        } else {
            this.d4Attribute = this.d6Attribute;
            this.d6Attribute = attribute;
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        const maxLength = 20;

        if (!this.playerName.trim() || /\s/.test(this.playerName)) {
            this.errorMessage = 'Veuillez choisir un nom sans caractère vide';
            this.showErrorBox = true;
            return;
        }

        if (this.playerName.length > maxLength) {
            this.errorMessage = `Le nom ne doit pas dépasser ${maxLength} caractères`;
            this.showErrorBox = true;
            return;
        }

        if (!this.selectedSkin) {
            this.errorMessage = 'Veuillez choisir un personnage';
            this.showErrorBox = true;
            return;
        }

        if (!this.bonus) {
            this.errorMessage = 'Veuillez choisir un bonus';
            this.showErrorBox = true;
            return;
        }

        this.character = this.characterService.createCharacter(
            this.playerName,
            this.selectedSkin,
            this.attributes,
            this.d6Attribute,
            this.d4Attribute,
        );

        this.dialogRef.close({
            character: this.character,
        });
    }

    onClearError(): void {
        this.errorMessage = '';
        this.showErrorBox = false;
    }
}
