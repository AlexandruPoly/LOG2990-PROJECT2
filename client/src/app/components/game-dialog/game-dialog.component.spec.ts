import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { GameDialogComponent } from './game-dialog.component';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('GameDialogComponent', () => {
    let component: GameDialogComponent;
    let fixture: ComponentFixture<GameDialogComponent>;
    let dialogRef: MatDialogRef<GameDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, BrowserAnimationsModule],
            providers: [{ provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } }],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(GameDialogComponent);
        component = fixture.componentInstance;
        dialogRef = TestBed.inject(MatDialogRef);
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should close the dialog on cancel', () => {
        component.onCancel();
        expect(dialogRef.close).toHaveBeenCalled();
    });

    it('should close the dialog with mapSize and gameMode on confirm', () => {
        component.mapSize = '5x5';
        component.gameMode = 'single';

        component.onConfirm();
        expect(dialogRef.close).toHaveBeenCalledWith({ mapSize: '5x5', gameMode: 'single' });
    });
});
