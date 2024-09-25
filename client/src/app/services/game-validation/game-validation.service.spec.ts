import { TestBed } from '@angular/core/testing';
import { mockGame1 } from '@app/mocks/mock-games';
import { GameValidationService } from './game-validation.service';

describe('GameValidationService', () => {
    let service: GameValidationService;
    const errorMessage = 'Vous devez corriger la/les erreur(s) suivante(s):<br><br>•';

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(GameValidationService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return invalid when map name is empty', () => {
        const invalidGame = { ...mockGame1, mapName: '' };
        const result = service.validateGameData(invalidGame, 0);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe(
            errorMessage + ' Un nom de jeu valide est requis.<br>• Toutes les cases ne sont pas accessibles.<br>• Il doit y avoir 50% de sol.',
        );
        expect(result.fields.isNameInvalid).toBe(true);
    });

    it('should return invalid when map description is empty', () => {
        const invalidGame = { ...mockGame1, mapComment: '' };
        const result = service.validateGameData(invalidGame, 0);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe(
            errorMessage +
                ' Une description de jeu valide est requise.<br>• Toutes les cases ne sont pas accessibles.<br>• Il doit y avoir 50% de sol.',
        );
        expect(result.fields.isDescriptionInvalid).toBe(true);
    });

    it('should return invalid when there are spawn points to place', () => {
        const result = service.validateGameData(mockGame1, 1);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe(
            errorMessage +
                ' Tous les points de spawn doivent être placés.<br>• Toutes les cases ne sont pas accessibles.<br>• Il doit y avoir 50% de sol.',
        );
    });

    // it('should return valid when all fields are correctly populated', () => {
    //     const result = service.validateGameData(mockGame1, 0);

    //     expect(result.isValid).toBe(true);
    //     expect(result.errorMessage).toBe('');
    //     expect(result.fields.isNameInvalid).toBe(false);
    //     expect(result.fields.isDescriptionInvalid).toBe(false);
    // });
});
