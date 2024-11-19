import { Character } from '@common/character';
import { GameStats } from '@common/game-stats';
import { ReachableTileInfo } from '@common/reachable-tile-info';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_LIST } from './mock-character';
import { MOCK_GAME_1 } from './mock-games';
export const EMPTY_GAME_STATS: GameStats = {
    totalTile: 0,
    totalItem: 0,
    totalTileExplored: [],
    totalDoorChanged: [],
    totalDoor: 0,
    flagPickedUpBy: [],
};
export const MOCK_GAME_DATA = {
    gameMap: MOCK_GAME_1,
    accessCode: 'test-access-code',
    playerCharacter: MOCK_CHARACTER_1,
    characterList: MOCK_CHARACTER_LIST,

    serverCountDown: 0,
    possibleMoves: [
        {
            coordinate: { x: 1, y: 1 },
            cost: 5,
            path: [
                { x: 0, y: 0 },
                { x: 1, y: 1 },
            ],
        },
    ] as ReachableTileInfo[],
    activePlayerID: MOCK_CHARACTER_1.id,
    possibleActionTab: [{ x: 2, y: 2 }],
    exitedPlayers: [],
    playerWon: MOCK_CHARACTER_1,
    showForfeitConfirm: false,
    isPerformingAction: false,
    isBetweenTurns: false,
    inCombat: false,
    myTurn: true,
    isActivePlayer: true,
    opponentCharacter: {} as Character,
    defenderDice: 2,
};
export const MOCK_POSSIBLE_MOVES = [
    {
        coordinate: { x: 1, y: 1 },
        cost: 5,
        path: [
            { x: 0, y: 0 },
            { x: 1, y: 1 },
        ],
    },
];
export const MOCK_POSSIBLE_ACTIONS = [
    { x: 1, y: 1 },
    { x: 2, y: 2 },
];
