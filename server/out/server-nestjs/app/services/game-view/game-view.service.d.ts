import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
export declare class GameViewService {
    gameMap: GameMap;
    characterList: Character[];
    setCharacters(playerList: Character[]): void;
    setGameMap(gameMap: GameMap): void;
    getCharacters(): Character[];
    getGameMap(): GameMap;
}
