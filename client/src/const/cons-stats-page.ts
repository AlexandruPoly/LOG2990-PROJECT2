import { PlayerStat } from '@common/player-stat';

export const PLAYER_STATS_TABLE: (keyof PlayerStat)[] = [
    'totalFight',
    'totalWin',
    'totalLose',
    'totalFlee',
    'totalDamageTaken',
    'totalDamageDealt',
    'totalTileExplored',
    'totalItemPickup',
];
export const PLAYER_STATS_STRINGS = [
    'Nombre de combats',
    'Nombre de victoires',
    'Nombre de défaites',
    'Nombre de fuites',
    'Nombre de dégâts reçus',
    'Nombre de dégâts infligés',
    '% des cases explorées',
    '% des objets ramassés',
];
export const PRESSED_ASCENDING_ARROW = 'assets/pressed_arrow_descending.png';
export const UNPRESSED_ASCENDING_ARROW = 'assets/unpressed_arrow_descending.png';
export const PRESSED_DESCENDING_ARROW = 'assets/pressed_arrow_ascending.png';
export const UNPRESSED_DESCENDING_ARROW = 'assets/unpressed_arrow_ascending.png';
export const PRESSED_ARROWS = [PRESSED_ASCENDING_ARROW, PRESSED_DESCENDING_ARROW];
export const UNPRESSED_ARROWS = [UNPRESSED_ASCENDING_ARROW, UNPRESSED_DESCENDING_ARROW];
export const SET_INDEX_TILES = 6;
export const SET_INDEX_ITEMS = 7;
export const MAX_STATS_INDEX = 7;
export const PERCENTAGE = 100;
