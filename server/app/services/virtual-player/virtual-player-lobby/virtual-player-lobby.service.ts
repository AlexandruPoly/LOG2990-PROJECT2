import { Injectable } from '@nestjs/common';
import { Character } from '@common/character';
import { virtualPlayerNames } from '@app/const/const-values';
import { Skin } from '@common/skin';
import { SKIN_LIST } from '@common/const-skins';

@Injectable()
export class VirtualPlayerLobbyService {
    bonus: string = '';
    attributes = {
        health: 4,
        speed: 4,
        defense: 4,
        damage: 4,
    };
    d6Attribute: string = 'defense';
    d4Attribute: string = 'damage';
    name: string = '';
    selectedSkin: Skin | null = null;

    constructor() {}

    createVirtualPlayer(character: Character) {
        
        this.randomBonus();
        this.randomAttributeDice();
        this.randomNames();
        this.randomAvailableSkin();

        character.d4Attribute = this.d4Attribute;
        character.d6Attribute = this.d6Attribute;
        character.maxHealth = this.attributes.health;
        character.health =  this.attributes.health;
        character.speed = this.attributes.speed;
        character.defense =  this.attributes.defense;
        character.damage =  this.attributes.damage;
        character.name = this.name;
        character.skin = this.selectedSkin as Skin;
        character.socketId = '';

        return character;
    }

    randomBonus(): void {
        const bonusOptions = ['health', 'speed'];
        this.bonus = bonusOptions[Math.floor(Math.random() * bonusOptions.length)];
    
        if (this.bonus === 'health') {
            this.attributes.health = 6;
            this.attributes.speed = 4;
        } else {
            this.attributes.speed = 6;
            this.attributes.health = 4;
        }
    }

    randomAttributeDice(): void {
        const attributes = ['defense', 'damage'];
        
        do {
            this.d6Attribute = attributes[Math.floor(Math.random() * attributes.length)];
            this.d4Attribute = attributes[Math.floor(Math.random() * attributes.length)];
        } while (this.d6Attribute === this.d4Attribute);
    }

    randomNames(): void {
        this.name = virtualPlayerNames[Math.floor(Math.random() * virtualPlayerNames.length)];
    }    

    randomAvailableSkin(): void {
        const availableSkins = SKIN_LIST.filter(skin => skin.isAvailable);
        if (availableSkins.length > 0) {
            this.selectedSkin = availableSkins[Math.floor(Math.random() * availableSkins.length)];
        } else {
            this.selectedSkin = null;
        }
    }
}