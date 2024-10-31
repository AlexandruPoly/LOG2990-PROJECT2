import { Character } from '@common/character';
import { GameMap } from '@app/interfaces/game-map';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GameViewService {
    gameMap: GameMap;
    characterList: Character[];

    setCharacters(playerList: Character[]): void {
        this.characterList = playerList.map((player) => player);
        this.determinePlayersTurn();
    }

   determinePlayersTurn(): void {
        if (!this.characterList || this.characterList.length === 0) return;

        this.characterList.sort((a, b) => b.speed - a.speed)

        for (let i = 0; i < this.characterList.length - 1; i++) {
            if (this.characterList[i].speed === this.characterList[i + 1].speed) {
                if (Math.random() < 0.5) {
                    [this.characterList[i], this.characterList[i + 1]] = [this.characterList[i + 1], this.characterList[i]];
                }
            }
        }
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
