import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { ErrorService } from '@app/services/error/error.service';
import { CharacterCreationDialogComponent } from './character-creation-dialog.component';

describe('CharacterCreationDialogComponent', () => {
    let component: CharacterCreationDialogComponent;
    let fixture: ComponentFixture<CharacterCreationDialogComponent>;
    let dialogRef: jasmine.SpyObj<MatDialogRef<CharacterCreationDialogComponent>>;
    let errorServiceSpy: jasmine.SpyObj<ErrorService>;
    beforeEach(async () => {
        const errorServiceMock = jasmine.createSpyObj('ErrorService', ['showError']);
        const dialogRefMock = jasmine.createSpyObj('MatDialogRef', ['close']);

        await TestBed.configureTestingModule({
            imports: [FormsModule, BrowserAnimationsModule, MatInputModule, CharacterCreationDialogComponent],
            providers: [
                { provide: MatDialogRef, useValue: dialogRefMock },
                { provide: ErrorService, useValue: errorServiceMock },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CharacterCreationDialogComponent);
        component = fixture.componentInstance;
        errorServiceSpy = TestBed.inject(ErrorService) as jasmine.SpyObj<ErrorService>;
        dialogRef = TestBed.inject(MatDialogRef) as jasmine.SpyObj<MatDialogRef<CharacterCreationDialogComponent>>;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should select a skin', () => {
        const skin = { name: 'skin', skinUrl: 'url' };
        component.selectSkin(skin);
        expect(component.selectedSkin).toEqual(skin);
    });

    it('should select a bonus', () => {
        component.selectBonus('health');
        expect(component.bonus).toEqual('health');
        expect(component.attributes).toEqual({ health: 6, speed: 4, defense: 4, damage: 4 });

        component.selectBonus('speed');
        expect(component.bonus).toEqual('speed');
        expect(component.attributes).toEqual({ health: 4, speed: 6, defense: 4, damage: 4 });
    });

    it('should not change the bonus if user clicks on selected bonus', () => {
        component.selectBonus('health');
        expect(component.bonus).toEqual('health');
        component.selectBonus('health');
        expect(component.bonus).toEqual('health');
    });

    it('should change the dice of an attribute', () => {
        component.d6Attribute = 'defense';
        component.d4Attribute = 'damage';

        component.changeAttributeDice('defense');
        expect(component.d6Attribute).toEqual('damage');
        expect(component.d4Attribute).toEqual('defense');

        component.changeAttributeDice('defense');
        expect(component.d6Attribute).toEqual('defense');
        expect(component.d4Attribute).toEqual('damage');
    });

    it('should not close the dialog if the player has not chosen a name', () => {
        component.selectSkin({ name: 'skin', skinUrl: 'url' });
        component.selectBonus('health');
        component.onConfirm();
        expect(errorServiceSpy.showError).toHaveBeenCalledWith(
            'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Veuillez choisir un nom sans caractère vide.<br>',
        );
        expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should not close the dialog if the player uses a name with empty characters', () => {
        component.characterName = '      ';
        component.selectSkin({ name: 'skin', skinUrl: 'url' });
        component.selectBonus('health');
        component.onConfirm();
        expect(errorServiceSpy.showError).toHaveBeenCalledWith(
            'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Veuillez choisir un nom sans caractère vide.<br>',
        );
        expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should not close the dialog if the player chooses a name with over 20 characters', () => {
        component.characterName = 'aaaaaaaaaaaaaaaaaaaaa';
        component.selectSkin({ name: 'skin', skinUrl: 'url' });
        component.selectBonus('health');
        component.onConfirm();
        expect(errorServiceSpy.showError).toHaveBeenCalledWith(
            'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Le nom ne doit pas dépasser 20 caractères.<br>',
        );
        expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should not allow the player to close the dialog if they have not selected a skin', () => {
        component.characterName = 'name';
        component.selectBonus('health');
        component.onConfirm();
        expect(errorServiceSpy.showError).toHaveBeenCalledWith(
            'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Veuillez choisir un avatar.<br>',
        );
        expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should not allow the player to close the dialog if they have not selected a bonus', () => {
        component.characterName = 'name';
        component.selectedSkin = { name: 'skin', skinUrl: 'url' };
        component.attributes = { health: 4, speed: 4, defense: 4, damage: 4 };
        component.d6Attribute = 'defense';
        component.d4Attribute = 'damage';
        component.onConfirm();
        expect(errorServiceSpy.showError).toHaveBeenCalledWith(
            'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Veuillez choisir un bonus.<br>',
        );
        expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should close the dialog on cancel', () => {
        component.onCancel();
        expect(dialogRef.close).toHaveBeenCalled();
    });

    it("should close the dialog with the player's name, skin and attributes on confirm", () => {
        let character = MOCK_CHARACTER_1;
        component.characterName = character.name;
        component.selectedSkin = character.skin;
        component.bonus = 'health';
        component.attributes = { health: character.health, speed: character.speed, defense: character.defense, damage: character.damage };
        component.onConfirm();
        character = component.character;
        expect(dialogRef.close).toHaveBeenCalledWith({ character });
    });
});
