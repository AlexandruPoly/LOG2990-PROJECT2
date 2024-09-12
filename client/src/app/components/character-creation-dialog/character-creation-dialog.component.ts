import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
export class GameDialogComponent {
    images = [
        { src: '../assets/character1.png', name: 'Perso1' },
        { src: '../assets/character2.png', name: 'Perso2' },
        { src: '../assets/character3.png', name: 'Perso3' },
    ];

    character: string = '';
    bonus: string = '';

    selectedImage = null;

    constructor(public dialogRef: MatDialogRef<GameDialogComponent>) {}

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        this.dialogRef.close({ character: this.character, bonus: this.bonus });
    }
}
