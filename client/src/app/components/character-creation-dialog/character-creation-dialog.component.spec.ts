// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { FormsModule } from '@angular/forms';
// import { CharacterCreationDialogComponent } from './character-creation-dialog.component';
// import { MatDialogRef } from '@angular/material/dialog';
// import { mockDialogRef } from '@app/mocks/mock-dialog';
// import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
// import { MatInputModule } from '@angular/material/input';

// describe('CharacterCreationDialogComponent', () => {
//     let component: CharacterCreationDialogComponent;
//     let fixture: ComponentFixture<CharacterCreationDialogComponent>;
//     let dialogRef: MatDialogRef<CharacterCreationDialogComponent>;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [FormsModule, CharacterCreationDialogComponent, BrowserAnimationsModule, MatInputModule],
//             providers: [{ provide: MatDialogRef, useValue: mockDialogRef }],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(CharacterCreationDialogComponent);
//         component = fixture.componentInstance;
//         dialogRef = TestBed.inject(MatDialogRef);
//         (dialogRef.close as jasmine.Spy).calls.reset();

//         fixture.detectChanges();
//     });

//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should select a skin', () => {
//         const skin = { name: 'skin', skinUrl: 'url' };
//         component.selectSkin(skin);
//         expect(component.selectedSkin).toEqual(skin);
//     });

//     it('should select a bonus', () => {
//         component.selectBonus('health');
//         expect(component.bonus).toEqual('health');
//         expect(component.attributes).toEqual({ health: 6, speed: 4, defense: 4, damage: 4 });

//         component.selectBonus('speed');
//         expect(component.bonus).toEqual('speed');
//         expect(component.attributes).toEqual({ health: 4, speed: 6, defense: 4, damage: 4 });
//     });

//     it('should not change the bonus if user clicks on selected bonus', () => {
//         component.selectBonus('health');
//         expect(component.bonus).toEqual('health');
//         component.selectBonus('health');
//         expect(component.bonus).toEqual('health');
//     });

//     it('should change the dice of an attribute', () => {
//         component.d6Attribute = 'defense';
//         component.d4Attribute = 'damage';

//         component.changeAttributeDice('defense');
//         expect(component.d6Attribute).toEqual('damage');
//         expect(component.d4Attribute).toEqual('defense');

//         component.changeAttributeDice('defense');
//         expect(component.d6Attribute).toEqual('defense');
//         expect(component.d4Attribute).toEqual('damage');
//     });

//     it('should not close the dialog if the player has not chosen a name', () => {
//         component.onConfirm();

//         expect(component.errorMessage).toBe('Veuillez choisir un nom sans caractère vide');
//         expect(dialogRef.close).not.toHaveBeenCalled();
//     });

//     it('should not close the dialog if the player uses a name with empty characters', () => {
//         component.playerName = '      ';
//         component.onConfirm();

//         expect(component.errorMessage).toBe('Veuillez choisir un nom sans caractère vide');
//         expect(dialogRef.close).not.toHaveBeenCalled();

//         component.onClearError();

//         component.playerName = '    a a a a    ';
//         component.onConfirm();

//         expect(component.errorMessage).toBe('Veuillez choisir un nom sans caractère vide');
//         expect(dialogRef.close).not.toHaveBeenCalled();
//     });

//     it('should not close the dialog if the player chooses a name with over 20 characters', () => {
//         component.playerName = 'aaaaaaaaaaaaaaaaaaaaa';
//         component.onConfirm();

//         expect(component.errorMessage).toBe('Le nom ne doit pas dépasser 20 caractères');
//         expect(dialogRef.close).not.toHaveBeenCalled();
//     });

//     it('should not allow the player to close the dialog if they have not selected a skin', () => {
//         component.playerName = 'name';
//         component.onConfirm();

//         expect(component.errorMessage).toBe('Veuillez choisir un personnage');
//         expect(dialogRef.close).not.toHaveBeenCalled();
//     });

//     it('should not allow the player to close the dialog if they have not selected a bonus', () => {
//         component.playerName = 'name';
//         component.selectedSkin = { name: 'skin', skinUrl: 'url' };
//         component.attributes = { health: 4, speed: 4, defense: 4, damage: 4 };
//         component.d6Attribute = 'defense';
//         component.d4Attribute = 'damage';
//         component.onConfirm();

//         expect(component.errorMessage).toBe('Veuillez choisir un bonus');
//         expect(dialogRef.close).not.toHaveBeenCalled();
//     });

//     it('should close the dialog on cancel', () => {
//         component.onCancel();
//         expect(dialogRef.close).toHaveBeenCalled();
//     });

//     it("should close the dialog with the player's name, skin and attributes on confirm", () => {
//         component.playerName = 'name';
//         component.selectedSkin = { name: 'skin', skinUrl: 'url' };
//         component.attributes = { health: 6, speed: 4, defense: 4, damage: 4 };
//         component.bonus = 'health';
//         component.d6Attribute = 'defense';
//         component.d4Attribute = 'damage';

//         component.onConfirm();

//         expect(dialogRef.close).toHaveBeenCalledWith({
//             playerName: 'name',
//             selectedSkin: { name: 'skin', skinUrl: 'url' },
//             attributes: { health: 6, speed: 4, defense: 4, damage: 4 },
//             d6Attribute: 'defense',
//             d4Attribute: 'damage',
//         });
//     });
// });
