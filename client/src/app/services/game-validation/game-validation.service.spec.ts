import { TestBed } from '@angular/core/testing';
import { GameValidationService } from './game-validation.service';
import { mockGame1 } from '@app/mocks/mock-games';

describe('GameValidationService', () => {
    let service: GameValidationService;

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
        expect(result.errorMessage).toBe('Un nom de jeu valide est requis.');
        expect(result.fields.isNameInvalid).toBe(true);
    });

    it('should return invalid when map description is empty', () => {
        const invalidGame = { ...mockGame1, mapComment: '' };
        const result = service.validateGameData(invalidGame, 0);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe('Une description de jeu valide est requise.');
        expect(result.fields.isDescriptionInvalid).toBe(true);
    });

    it('should return invalid when map size is less than or equal to 0', () => {
        const invalidGame = { ...mockGame1, mapSize: 0 };
        const result = service.validateGameData(invalidGame, 0);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe('Une taille de jeu valide est requise.');
        expect(result.fields.isSizeInvalid).toBe(true);
    });

    it('should return invalid when game mode is empty', () => {
        const invalidGame = { ...mockGame1, gameMode: '' };
        const result = service.validateGameData(invalidGame, 0);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe('Un mode de jeu valide est requis.');
        expect(result.fields.isModeInvalid).toBe(true);
    });

    it('should return invalid when there are spawn points to place', () => {
        const result = service.validateGameData(mockGame1, 1);

        expect(result.isValid).toBe(false);
        expect(result.errorMessage).toBe('Il reste des points d\'apparition à placer.');
    });

    it('should return valid when all fields are correctly populated', () => {
        const result = service.validateGameData(mockGame1, 0);

        expect(result.isValid).toBe(true);
        expect(result.errorMessage).toBe('');
        expect(result.fields.isNameInvalid).toBe(false);
        expect(result.fields.isDescriptionInvalid).toBe(false);
        expect(result.fields.isSizeInvalid).toBe(false);
        expect(result.fields.isModeInvalid).toBe(false);
    });
});
