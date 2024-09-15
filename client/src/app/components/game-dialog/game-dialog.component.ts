import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';

@Component({
    selector: 'app-game-dialog',
    templateUrl: 'game-dialog.component.html',
    styleUrls: ['game-dialog.component.scss'],
    standalone: true,
    imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule, EightBitButtonComponent],
})
export class GameDialogComponent {
    options = [
        { value: 'option1', viewValue: 'Option 1' },
        { value: 'option2', viewValue: 'Option 2' },
        { value: 'option3', viewValue: 'Option 3' },
    ];
    mapSize: string = '';
    gameMode: string = '';

    constructor(public dialogRef: MatDialogRef<GameDialogComponent>) {}

    onCancel(): void {
        this.dialogRef.close();
    }

    onConfirm(): void {
        this.dialogRef.close({ mapSize: this.mapSize, gameMode: this.gameMode });
    }
}
