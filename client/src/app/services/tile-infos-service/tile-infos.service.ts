import { Injectable, signal, WritableSignal } from '@angular/core';
import { Character } from '@common/character';
import { Tile } from '@common/tile';

@Injectable({
    providedIn: 'root',
})
export class TileInfosService {
    private _character: WritableSignal<Character | null> = signal(null);
    private _tile: WritableSignal<Tile | null> = signal(null);

    get tile(): WritableSignal<Tile | null> {
        return this._tile;
    }

    get character(): WritableSignal<Character | null> {
        return this._character;
    }

    set tile(tile: Tile) {
        this._tile.set(tile);
    }

    set character(character: Character) {
        this._character.set(character);
    }
}
