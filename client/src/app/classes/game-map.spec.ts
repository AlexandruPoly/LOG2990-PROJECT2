import { GameMode, MapSize } from 'src/const/const-game-map';
import { GameMap } from './game-map';

describe('Map', () => {
    it('should create an instance', () => {
        expect(new GameMap(MapSize.BigSizeMap, GameMode.Classic)).toBeTruthy();
    });
});
