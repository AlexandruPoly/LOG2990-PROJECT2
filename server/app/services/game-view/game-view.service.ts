import { GameMap } from '@app/interfaces/game-map';
import { Character } from '@common/character';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GameViewService {
    gameMap: GameMap;
    characterList: Character[];
    spawnPoint: Coordinate[];

    setCharacters(playerList: Character[]): void {
        this.characterList = playerList.map((player) => player);
    }

    setGameMap(gameMap: GameMap): void {
        this.gameMap = gameMap;
        this.findSpawnPoint();
    }

    getCharacters(): Character[] {
        return this.characterList;
    }

    getGameMap(): GameMap {
        return this.gameMap;
    }

    getSpawnPoint(): Coordinate[] {
        return this.spawnPoint;
    }

    assignSpawnPointToCharacter(): void {
        const spawnPoint = this.spawnPoint.map((point) => point);
        this.characterList.forEach((character) => {
            const randomIndex = Math.floor(Math.random() * spawnPoint.length);
            character.position = spawnPoint[randomIndex];
            character.spawnPosition = spawnPoint[randomIndex];
            spawnPoint.splice(randomIndex, 1);
        });
    }

    private findSpawnPoint(): void {
        for (let x = 0; x < this.gameMap.mapGrid.length; x++) {
            for (let y = 0; y < this.gameMap.mapGrid[x].length; y++) {
                if (this.gameMap.mapGrid[x][y].itemType === 'SpawnPoint') {
                    this.spawnPoint.push({ x, y });
                }
            }
        }
    }
}
