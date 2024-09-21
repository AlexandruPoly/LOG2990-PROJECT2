import { GameMap } from '@app/interfaces/game-map';

export const mockGame1: GameMap = {
    _id: '1',
    mapSize: 2,
    mapGrid: [[], []],
    mapName: 'Game 1',
    gameMode: 'Classic',
    mapImage: null,
    spawnPointNumber: 2,
    objectNumber: 2,
    isVisible: true,
    mapComment: 'Allo',
    spawnPointCoord: [
        { x: 10, y: 20 },
        { x: 30, y: 40 },
    ],
    objectCoord: [
        { x: 10, y: 20 },
        { x: 30, y: 40 },
    ],
    lastModified: '',
};

export const mockGame2: GameMap = {
    _id: '2',
    mapSize: 2,
    mapGrid: [[], []],
    mapName: 'Game 2',
    gameMode: 'Classic',
    mapImage: null,
    spawnPointNumber: 2,
    objectNumber: 2,
    isVisible: true,
    mapComment: 'Allo',
    spawnPointCoord: [
        { x: 10, y: 20 },
        { x: 30, y: 40 },
    ],
    objectCoord: [
        { x: 10, y: 20 },
        { x: 30, y: 40 },
    ],
    lastModified: '',
};
