// import { TestBed } from '@angular/core/testing';
// import { Character } from '@app/interfaces/character';
// import { Skin } from '@app/interfaces/skin';
// import { CharacterService } fro./creation-page.serviceice';

// describe('CharacterService', () => {
//     let service: CharacterService;

//     beforeEach(() => {
//         TestBed.configureTestingModule({});
//         service = TestBed.inject(CharacterService);
//     });

//     it('should create', () => {
//         expect(service).toBeTruthy();
//     });

//     it('should generate an id', () => {
//         const id1 = service.generateId();
//         const id2 = service.generateId();

//         expect(id1).toBeTruthy();
//         expect(id2).toBeTruthy();
//         expect(id1).not.toBe(id2);
//     });

//     it('should create a character', () => {
//         const skin: Skin = { name: 'skin', skinUrl: 'url' };
//         const attributes = { health: 6, speed: 4, damage: 4, defense: 4 };
//         const character: Character = service.createCharacter('name', skin, attributes, 'defense', 'damage');

//         expect(character).toBeTruthy();
//         expect(character.name).toBe('name');
//         expect(character.skin).toBe(skin);
//         expect(character.health).toBe(attributes.health);
//         expect(character.speed).toBe(attributes.speed);
//         expect(character.damage).toBe(attributes.damage);
//         expect(character.defense).toBe(attributes.defense);
//         expect(character.d6Attribute).toBe('defense');
//         expect(character.d4Attribute).toBe('damage');
//         expect(character.id).toBeTruthy();
//     });
// });
