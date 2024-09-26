import { Injectable, signal, WritableSignal } from '@angular/core';
import { Character } from '@app/interfaces/character';

@Injectable({
    providedIn: 'root',
})
export class CharacterService {
    // TODO
    characters: WritableSignal<Character[]>;

    // generateId(): string {
    //     Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    // }

    // createCharacter(
    //     name: string,
    //     skin: string,
    //     attributes: { health: number; speed: number; damage: number; defense: number },
    //     d6Attribute: string,
    //     d4Attribute: string,
    // ): Character {
    //   
    //     return {   
    //         name,
    //         skin,
    //         health: attributes.health,
    //         speed: attributes.speed,
    //         damage: attributes.damage,
    //         defense: attributes.defense,
    //         d6Attribute,
    //         d4Attribute,
    //         id: generateId(),
    //     };
    // }

    private initialCharacters: Character[] = [
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 0,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 1,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 2,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 3,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 4,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 5,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 6,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 7,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 8,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 9,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 10,
        },
        {
            name: '',
            src: '../assets/character.png',
            health: 4,
            speed: 4,
            damage: 4,
            defense: 4,
            id: 11,
        },
    ];
    constructor() {
        this.characters = signal(this.initialCharacters);
    }
}
