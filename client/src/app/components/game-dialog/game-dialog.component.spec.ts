import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { GameDialogComponent } from './game-dialog.component';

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
        component.mapSize = 10;
        component.gameMode = 'single';

        component.onConfirm();
        expect(dialogRef.close).toHaveBeenCalledWith({ mapSize: 10, gameMode: 'single' });
    });
});
