import { Injectable } from '@angular/core';
import { GameMap } from '@app/interfaces/game-map';
import { ValidationFields } from '@app/interfaces/validation-fields';

@Injectable({
    providedIn: 'root',
})
export class GameValidationService {
    validateGameData(game: GameMap, numberSpawnPointToPlace: number): { isValid: boolean; errorMessage: string; fields: ValidationFields } {
        let errorMessage = '';
        let isValid = true;

        const fields: ValidationFields = {
            isNameInvalid: false,
            isDescriptionInvalid: false,
            isSizeInvalid: false,
            isModeInvalid: false,
        };

        if (!game.mapName || game.mapName.trim() === '') {
            errorMessage = 'Un nom de jeu valide est requis.';
            fields.isNameInvalid = true;
            isValid = false;
        } else if (!game.mapComment || game.mapComment.trim() === '') {
            errorMessage = 'Une description de jeu valide est requise.';
            fields.isDescriptionInvalid = true;
            isValid = false;
        } else if (!game.mapSize || game.mapSize <= 0) {
            errorMessage = 'Une taille de jeu valide est requise.';
            fields.isSizeInvalid = true;
            isValid = false;
        } else if (!game.gameMode || game.gameMode.trim() === '') {
            errorMessage = 'Un mode de jeu valide est requis.';
            fields.isModeInvalid = true;
            isValid = false;
        } else if (numberSpawnPointToPlace !== 0) {
            errorMessage = "Il reste des points d'apparition à placer.";
            isValid = false;
        }

        return { isValid, errorMessage, fields };
    }
}
