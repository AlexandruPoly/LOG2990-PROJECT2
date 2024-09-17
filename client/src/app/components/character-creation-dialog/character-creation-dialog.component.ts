import { Component } from '@angular/core';
import { FormsModule  } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';


@Component({
    selector: 'app-game-dialog',
    standalone: true,
    templateUrl: './character-creation-dialog.component.html',
    styleUrls: ['./character-creation-dialog.component.scss'],
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
})
export class CharacterCreationDialogComponent {
    characters = [
        { src: '../assets/character.png', name: 'Perso1' },
        { src: '../assets/character.png', name: 'Perso2' },
        { src: '../assets/character.png', name: 'Perso3' },
        { src: '../assets/character.png', name: 'Perso4' },
        { src: '../assets/character.png', name: 'Perso5' },
        { src: '../assets/character.png', name: 'Perso6' },
        { src: '../assets/character.png', name: 'Perso7' },
        { src: '../assets/character.png', name: 'Perso8' },
        { src: '../assets/character.png', name: 'Perso9' },
        { src: '../assets/character.png', name: 'Perso10' },
        { src: '../assets/character.png', name: 'Perso11' },
        { src: '../assets/character.png', name: 'Perso12' },
    ];

    playerName: string = '';
    selectedCharacter : { src: string; name: string } | null = null;;
    bonus: string = '';

    constructor(public dialogRef: MatDialogRef<CharacterCreationDialogComponent>) {}

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        if(this.selectedCharacter === null) {
            alert('Please select a character');
            return;
        }
        
        this.dialogRef.close({ playerName: this.playerName, selectedCharacter: this.selectedCharacter, bonus: this.bonus });
    }

    selectCharacter(character: { src: string; name: string }): void {
        this.selectedCharacter = character;
        console.log(this.selectedCharacter.name);
    }
}
