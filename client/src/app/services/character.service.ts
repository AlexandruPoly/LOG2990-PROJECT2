import { Injectable, signal, WritableSignal } from '@angular/core';
import { Character } from '@app/interfaces/character';

@Injectable({
    providedIn: 'root',
})
export class CharacterService {
    // TODO
    characters: WritableSignal<Character[]>;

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
