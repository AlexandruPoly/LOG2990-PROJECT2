import { Component, Input, inject } from '@angular/core';
import { FormsModule  } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Character } from '@app/interfaces/character';
import { CharacterService } from '@app/services/character.service';
import { EightBitButtonComponent } from '../eight-bit-button/eight-bit-button.component';


@Component({
    selector: 'app-game-dialog',
    standalone: true,
    templateUrl: './character-creation-dialog.component.html',
    styleUrls: ['./character-creation-dialog.component.scss'],
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent],
})
export class CharacterCreationDialogComponent {
    @Input() selectedGame: unknown;

    characters = inject(CharacterService).characters;

    playerName: string = '';
    selectedCharacter : Character | null = null;;
    bonus: string = '';
    d6Attribute: string = '';
    d4Attribute: string = '';

    attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4
    };

    onBonusChange(): void {
        if (this.bonus === 'health') {
            this.attributes.health = 6;    // Set Vie to 6
            this.attributes.speed = 4; // Reset Rapidité to 4
          } else if (this.bonus === 'speed') {
            this.attributes.speed = 6; // Set Rapidité to 6
            this.attributes.health = 4;     // Reset Vie to 4
          }
    }          

    constructor(public dialogRef: MatDialogRef<CharacterCreationDialogComponent>) {}

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        if (!this.playerName.trim()) {
            alert('Veuillez choisir un nom.');
            return;
        }

        if(this.selectedCharacter === null) {
            alert('Veuillez sélectionner un personnage');
            return;     
        }

        if (!this.bonus) {
            alert('Veuillez choisir un bonus.');
            return;
        }
        
        if (!this.d6Attribute) {
            alert('Veuillez choisir un attribut pour le dé à 6 faces.');
            return;
        }

        if(this.bonus === 'health') {
            this.selectedCharacter.health += 2;
        } else {
            this.selectedCharacter.speed += 2;
        }

        if(this.d6Attribute === 'defense') {
            this.d4Attribute = 'damage';
        } else {
            this.d4Attribute = 'defense';
        }

        this.dialogRef.close({ 
            playerName: this.playerName, 
            selectedCharacter: this.selectedCharacter, 
            bonus: this.bonus, 
            d6Attribute: this.d6Attribute, 
            d4Attribute: this.d4Attribute
        });
    }

    selectCharacter(character: Character): void {
        this.selectedCharacter = character;
        console.log(this.selectedCharacter);
    }
}
