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
    showConfirmBox: boolean = false;
    showErrorBox: boolean = false;

    errorMessage: string;

    // skins = {'../assets/character.png'}

    playerName: string = '';
    // selectedSkin: string = '';
    selectedCharacter: Character | null = null;
    bonus: string = '';
    d6Attribute: string = 'defense';
    d4Attribute: string = 'damage';
    attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4,
    };

    constructor(public dialogRef: MatDialogRef<CharacterCreationDialogComponent>) {}
    
    selectCharacter(character: Character): void {
        this.selectedCharacter = character;
    }
    
    selectBonus(bonus: string): void {
        if(this.bonus === bonus) {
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

    changeAttributeDice(attribute: string): void 
    {
        if(attribute === this.d6Attribute ) {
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
        if (!this.playerName.trim() || /\s/.test(this.playerName)) {
            this.errorMessage = 'Veuillez choisir un nom sans caractères vides.';
            this.showErrorBox = true;
            return;
        }

        // if (!this.selectedSkin) {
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

        // TODO : À retirer
        if (!this.d6Attribute) {
            this.errorMessage = 'Veuillez choisir un attribut pour le dé à 6 faces.';
            this.showErrorBox = true;
            return;
        }

        // TODO : À retirer
        if (this.bonus === 'health') {
            this.selectedCharacter.health += 2;
        } else {
            this.selectedCharacter.speed += 2;
        }

        // TODO : À retirer
        if (this.d6Attribute === 'defense') {
            this.d4Attribute = 'damage';
        } else {
            this.d4Attribute = 'defense';
        }

        this.dialogRef.close({
            playerName: this.playerName,
            // selectedSkin: this.selectedSkin,
            selectedCharacter: this.selectedCharacter,
            // attributes,
            bonus: this.bonus,
            d6Attribute: this.d6Attribute,
            d4Attribute: this.d4Attribute,
        });
    }

    onClearError(): void {
        this.errorMessage = '';
        this.showErrorBox = false;
    }
}
