import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GameViewService {
    gameMap: GameMap;
    characterList: Character[];

    setCharacters(playerList: Character[]): void {
        this.characterList = playerList.map((player) => player);
    }

    setGameMap(gameMap: GameMap): void {
        this.gameMap = gameMap;
    }

    getCharacters(): Character[] {
        return this.characterList;
    }

    getGameMap(): GameMap {
        return this.gameMap;
    }
}
