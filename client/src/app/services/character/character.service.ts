import { Injectable } from '@angular/core';
import { Character } from '@app/interfaces/character';
import { Skin } from '@app/interfaces/skin';

@Injectable({
    providedIn: 'root',
})
export class CharacterService {
    // TODO
    skins: Skin[] = [
        { name: 'Skin 1', skinUrl: 'assets/characters/PERSO1.png' },
        { name: 'Skin 2', skinUrl: 'assets/characters/PERSO2.png' },
        { name: 'Skin 3', skinUrl: 'assets/characters/PERSO3.png' },
        { name: 'Skin 4', skinUrl: 'assets/characters/PERSO4.png' },
        { name: 'Skin 5', skinUrl: 'assets/characters/PERSO5.png' },
        { name: 'Skin 6', skinUrl: 'assets/characters/PERSO1.png' },
        { name: 'Skin 7', skinUrl: 'assets/characters/PERSO2.png' },
        { name: 'Skin 8', skinUrl: 'assets/characters/PERSO3.png' },
        { name: 'Skin 9', skinUrl: 'assets/characters/PERSO4.png' },
        { name: 'Skin 10', skinUrl: 'assets/characters/PERSO5.png' },
        { name: 'Skin 11', skinUrl: 'assets/characters/PERSO1.png' },
        { name: 'Skin 12', skinUrl: 'assets/characters/PERSO2.png' },
    ];

    generateId(): string {
        const crypto = require('node:crypto');
        return crypto.randomUUID();
    }

    createCharacter(
        name: string,
        skin: Skin,
        attributes: { health: number; speed: number; damage: number; defense: number },
        d6Attribute: string,
        d4Attribute: string,
    ): Character {
        return {
            name,
            skin,
            health: attributes.health,
            speed: attributes.speed,
            damage: attributes.damage,
            defense: attributes.defense,
            d6Attribute,
            d4Attribute,
            id: this.generateId(),
            isAdmin: false,
            gamesWon: 0,
        };
    }
}
