export const MAP_SMALL_SIZE = 10;
export const MAP_MEDIUM_SIZE = 15;
export const MAP_BIG_SIZE = 20;
export const MAP_SMALL_SPAWN_POINT = 2;
export const MAP_MEDIUM_SPAWN_POINT = 4;
export const MAP_BIG_SPAWN_POINT = 6;
export const FULL_MAP_DIMENSION = 100;
export enum SpawnPointNumber {
    SmallSpawnPointNum = 2,
    MediumSpawnPointNum = 4,
    BigSpawnPointNum = 6,
}
export enum MapSize {
    SmallSizeMap = 10,
    MediumSizeMap = 15,
    BigSizeMap = 20,
    Default = 0,
}
export enum GameMode {
    Classic = 'Classic',
    CTF = 'Capture the flag',
}

export enum NbPlayers {
    SmallSizeMap = 2,
    MediumSizeMap = 4,
    BigSizeMap = 6,
    Default = 0,
}

export enum NbTile {
    SmallSizeMap = '100 (10x10)',
    MediumSizeMap = '225 (15x15)',
    BigSizeMap = '400 (20x20)',
    Default = '0',
}
