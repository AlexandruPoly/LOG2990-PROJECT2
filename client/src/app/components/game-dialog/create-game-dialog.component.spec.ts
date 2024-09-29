import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CreateGameDialogComponent } from './create-game-dialog.component';
import { mockDialogRef } from '@app/mocks/mock-dialog';
import { MAP_SMALL_SIZE, MAP_MEDIUM_SIZE, MAP_BIG_SIZE, GameMode } from 'src/const/const-game-map';

describe('GameDialogComponent', () => {
    let component: CreateGameDialogComponent;
    let fixture: ComponentFixture<CreateGameDialogComponent>;
    let dialogRef: MatDialogRef<CreateGameDialogComponent>;

    const EXPECTED_SMALL_NB_PLAYERS = 2;
    const EXPECTED_MEDIUM_NB_PLAYERS = 4;
    const EXPECTED_BIG_NB_PLAYERS = 6;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                FormsModule,
                MatFormFieldModule,
                MatInputModule,
                MatButtonModule,
                MatSelectModule,
                BrowserAnimationsModule,
                CreateGameDialogComponent,
            ],
            providers: [{ provide: MatDialogRef, useValue: mockDialogRef }],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CreateGameDialogComponent);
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
        component.mapSize = 15;
        component.gameMode = GameMode.CTF;

        component.onConfirm();
        expect(dialogRef.close).toHaveBeenCalledWith({ mapSize: 15, gameMode: GameMode.CTF });
    });

    it('should set nbPlayers and nbTile correctly when mapSize changes', () => {
        component.mapSize = MAP_SMALL_SIZE;
        component.onMapSizeChange();
        expect(component.nbPlayers).toBe(EXPECTED_SMALL_NB_PLAYERS);
        expect(component.nbTile).toBe('100 (10x10)');

        component.mapSize = MAP_MEDIUM_SIZE;
        component.onMapSizeChange();
        expect(component.nbPlayers).toBe(EXPECTED_MEDIUM_NB_PLAYERS);
        expect(component.nbTile).toBe('225 (15x15)');

        component.mapSize = MAP_BIG_SIZE;
        component.onMapSizeChange();
        expect(component.nbPlayers).toBe(EXPECTED_BIG_NB_PLAYERS);
        expect(component.nbTile).toBe('400 (20x20)');
    });

    it('should reset nbPlayers and nbTile to default for invalid mapSize', () => {
        component.mapSize = 999;
        component.onMapSizeChange();
        expect(component.nbPlayers).toBe(0);
        expect(component.nbTile).toBe('0');
    });

    it('should set gameMode correctly when onGameModeSizeChange is called', () => {
        component.gameMode = GameMode.Classic;
        component.onGameModeSizeChange();
        expect(component.gameMode).toBe(GameMode.Classic);

        component.gameMode = GameMode.CTF;
        component.onGameModeSizeChange();
        expect(component.gameMode).toBe(GameMode.CTF);
    });

    it('should set default gameMode for invalid gameMode', () => {
        component.gameMode = 'InvalidMode' as GameMode;
        component.onGameModeSizeChange();
        expect(component.gameMode).toBe(GameMode.Classic);
    });

    it('should handle afterClosed properly from mockDialogRef', (done) => {
        const afterClosed$ = dialogRef.afterClosed();
        afterClosed$.subscribe((result) => {
            expect(result).toBe(true);
            done();
        });
    });
});
