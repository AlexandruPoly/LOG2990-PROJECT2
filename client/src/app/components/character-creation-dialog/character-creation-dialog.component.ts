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
import { Character } from '@app/interfaces/character';
import { Skin } from '@app/interfaces/skin';
import { ErrorService } from '@app/services/error/error.service';
import { SkinList } from 'src/const/const-skins';
import { v4 as uuidv4 } from 'uuid';

@Component({
    selector: 'app-game-dialog',
    standalone: true,
    templateUrl: './character-creation-dialog.component.html',
    styleUrls: ['./character-creation-dialog.component.scss'],
    imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent, MatTooltip],
})
export class CharacterCreationDialogComponent {
    private characterName: string = '';
    private selectedSkin: Skin | null = null;
    private bonus: string = '';
    private d6Attribute: string = 'defense';
    private d4Attribute: string = 'damage';
    private attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4,
    };
    character: Character;
    skins = SkinList;

    constructor(
        public dialogRef: MatDialogRef<CharacterCreationDialogComponent>,
        private errorService: ErrorService,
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
        let errorList = '';

        if (!this.characterName.trim() || /\s/.test(this.characterName)) {
            errorList += '• Veuillez choisir un nom sans caractère vide.<br>';
        }

        if (this.characterName.length > maxLength) {
            errorList += `• Le nom ne doit pas dépasser ${maxLength} caractères.<br>`;
        }

        if (!this.selectedSkin) {
            errorList += '• Veuillez choisir un avatar.<br>';
        }

        if (!this.bonus) {
            errorList += '• Veuillez choisir un bonus.<br>';
        }

        if (errorList) {
            this.errorService.showError('Vous devez corriger la/les erreur(s) suivante(s):<br><br>' + errorList);
            return;
        }

        this.character = {
            name: this.characterName,
            id: uuidv4(),
            skin: this.selectedSkin as Skin,
            health: this.attributes.health,
            speed: this.attributes.speed,
            defense: this.attributes.defense,
            damage: this.attributes.damage,
            d6Attribute: this.d6Attribute,
            d4Attribute: this.d4Attribute,
            isAdmin: false,
            gamesWon: 0,
        };

        this.dialogRef.close(this.character);
    }
}
