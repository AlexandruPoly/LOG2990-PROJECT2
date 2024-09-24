import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { Character } from '@app/interfaces/character';
import { CharacterService } from '@app/services/character.service';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';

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
    @Input() selectedGame: unknown;

    characters = inject(CharacterService).characters;
    showErrorBox: boolean = false;
    errorMessage: string;
    playerName: string = '';
    selectedCharacter: Character | null = null;
    bonus: string = '';
    d6Attribute: string = '';
    d4Attribute: string = '';
    attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4,
    };

    constructor(public dialogRef: MatDialogRef<CharacterCreationDialogComponent>) {}

    // onBonusChange(): void {
    //     if(this.selectedCharacter) {
    //         if (this.bonus === 'health') {
    //             this.selectedCharacter.health == 6;
    //             this.selectedCharacter.speed == 4;
    //         } else if (this.bonus === 'speed') {
    //             this.selectedCharacter.health == 6;
    //             this.selectedCharacter.speed == 4;
    //         }
    //     }
    // }

    onBonusChange(): void {
        if (this.bonus === 'health') {
            this.attributes.health = 6;
            this.attributes.speed = 4; 
        } else if (this.bonus === 'speed') {
            this.attributes.speed = 6; 
            this.attributes.health = 4; 
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        if (!this.playerName.trim() || /\s/.test(this.playerName)) {
            this.errorMessage = 'Veuillez entrer un nom de joueur valide.';
            this.showErrorBox = true;
            return;
        }

        if (this.selectedCharacter === null) {
            this.errorMessage = 'Veuillez choisir un personnage.';
            this.showErrorBox = true;
            return;
        }

        if (!this.bonus) {
            this.errorMessage = 'Veuillez choisir un bonus.';
            this.showErrorBox = true;
            return;
        }

        if (!this.d6Attribute) {
            this.errorMessage = 'Veuillez choisir un attribut pour le dé à 6 faces.';
            this.showErrorBox = true;
            return;
        }

        if (this.bonus === 'health') {
            this.selectedCharacter.health += 2;
        } else {
            this.selectedCharacter.speed += 2;
        }

        if (this.d6Attribute === 'defense') {
            this.d4Attribute = 'damage';
        } else {
            this.d4Attribute = 'defense';
        }

        this.dialogRef.close({
            playerName: this.playerName,
            selectedCharacter: this.selectedCharacter,
            bonus: this.bonus,
            d6Attribute: this.d6Attribute,
            d4Attribute: this.d4Attribute,
        });
    }

    selectCharacter(character: Character): void {
        this.selectedCharacter = character;
    }

    onClearError(): void {
        this.errorMessage = '';
        this.showErrorBox = false;
    }
}
