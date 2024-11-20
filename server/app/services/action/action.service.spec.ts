import { MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3 } from '@app/mocks/mock-character';
import { CLOSED_DOOR, EMPTY_GAME_STATS, MOCK_GAME_MAP_5, MOCK_TILE_1, MOCK_TILE_WALL, OPEN_DOOR } from '@app/mocks/mock-games';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { Character } from '@common/character';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { ActionService } from './action.service';

describe('ActionService', () => {
    let service: ActionService;
    let gameDataService: GameDataService;
    let combatManagementService: CombatManagementService;
    let server: Server;

    const accessCode = 'test-access-code';
    const mockCharacter = MOCK_CHARACTER_1;
    const mockPlayerList = [mockCharacter];
    const targetPosition: Coordinate = { x: 6, y: 5 };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ActionService,
                {
                    provide: GameDataService,
                    useValue: {
                        getActivePlayerId: jest.fn().mockReturnValue(mockCharacter.id),
                        getPlayerList: jest.fn().mockReturnValue(mockPlayerList),
                        getGameMapTile: jest.fn().mockReturnValue({ tileType: TileType.ClosedDoor }),
                        getPlayerById: jest.fn().mockReturnValue(mockCharacter),
                        getCurrentTime: jest.fn().mockReturnValue(0),
                        getActivePlayer: jest.fn().mockReturnValue(mockCharacter),
                        setGameMapTile: jest.fn(),
                        setPlayerList: jest.fn(),
                        getGameMap: jest.fn(),
                        getGameStats: jest.fn().mockReturnValue(EMPTY_GAME_STATS),
                        getTileString: jest.fn(),
                    },
                },
                {
                    provide: CombatManagementService,
                    useValue: {
                        handleCombatStart: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<ActionService>(ActionService);
        gameDataService = module.get<GameDataService>(GameDataService);
        combatManagementService = module.get<CombatManagementService>(CombatManagementService);

        server = {
            to: jest.fn().mockReturnValue({
                emit: jest.fn(),
            }),
        } as unknown as Server;
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('isActionPossible', () => {
        it('should return an array of coordinates', () => {
            const result = service.isActionPossible(accessCode);

            expect(result).toEqual([
                { x: -1, y: 0 },
                { x: 1, y: 0 },
                { x: 0, y: -1 },
                { x: 0, y: 1 },
            ]);
        });
        it('should check for characters on the four axes if character has a RayGun in their inventory', () => {
            jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_3);
            MOCK_CHARACTER_3.inventory = [ItemType.RayGun];
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);
            jest.spyOn(service as unknown as { canUseAction: (accessCode: string) => boolean }, 'canUseAction').mockReturnValue(false);
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_5);
            jest.spyOn(
                service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => Character },
                'findCharacterOnTile',
            ).mockReturnValue(MOCK_CHARACTER_2);

            const result = service.isActionPossible(accessCode);

            expect(result).toEqual([
                { x: 4, y: 5 },
                { x: 5, y: 4 },
            ]);
        });
        it('should be blocked by closed doors when looking for players with rayGun', () => {
            jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_3);
            MOCK_CHARACTER_3.inventory = [ItemType.RayGun];
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);
            jest.spyOn(service as unknown as { canUseAction: (accessCode: string) => boolean }, 'canUseAction').mockReturnValue(false);
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_5);
            jest.spyOn(
                service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => Character },
                'findCharacterOnTile',
            ).mockReturnValue(undefined);

            const result = service.isActionPossible(accessCode);

            expect(result).toEqual([]);
        });
        it('should be blocked by walls when looking for players with rayGun', () => {
            jest.spyOn(gameDataService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_3);
            MOCK_CHARACTER_3.inventory = [ItemType.RayGun];
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(MOCK_TILE_WALL);
            jest.spyOn(service as unknown as { canUseAction: (accessCode: string) => boolean }, 'canUseAction').mockReturnValue(false);
            jest.spyOn(gameDataService, 'getGameMap').mockReturnValue(MOCK_GAME_MAP_5);
            jest.spyOn(
                service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => Character },
                'findCharacterOnTile',
            ).mockReturnValue(undefined);

            const result = service.isActionPossible(accessCode);

            expect(result).toEqual([]);
        });
    });

    describe('actionPerformedOn', () => {
        it('should open a closed door and emit UpdateMap event', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.DoorAction, {
                userName: mockCharacter.name,
                message: LogMessage.DoorOpened,
                sentTime: 0,
                playerList: mockPlayerList,
            });
        });

        it('should close an open door and emit UpdateMap event', () => {
            const tile = { ...OPEN_DOOR };
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(tile);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);
            expect(server.to(accessCode).emit).toHaveBeenCalledWith(SocketEvent.DoorAction, {
                userName: mockCharacter.name,
                message: LogMessage.DoorClosed,
                sentTime: 0,
                playerList: mockPlayerList,
            });
        });

        it('should not do anything if tile is not a door or character', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(undefined);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(combatManagementService.handleCombatStart).not.toHaveBeenCalled();
            expect(gameDataService.setGameMapTile).not.toHaveBeenCalled();
            expect(server.to).not.toHaveBeenCalled();
        });

        it('should initiate combat if a character is on the target tile', () => {
            jest.spyOn(
                service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => Character },
                'findCharacterOnTile',
            ).mockReturnValue(MOCK_CHARACTER_2);

            service.actionPerformedOn(server, accessCode, targetPosition, MOCK_CHARACTER_1);

            expect(combatManagementService.handleCombatStart).toHaveBeenCalledWith(accessCode, MOCK_CHARACTER_1, MOCK_CHARACTER_2, server);
        });

        it('should return early if no tile exists at the action position', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(undefined);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(combatManagementService.handleCombatStart).not.toHaveBeenCalled();
            expect(gameDataService.setGameMapTile).not.toHaveBeenCalled();
            expect(server.to).not.toHaveBeenCalled();
        });

        it('should return player if characterList is longer than 1', () => {
            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([MOCK_CHARACTER_1, MOCK_CHARACTER_2]);

            const result = service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(result).toBe(true);
            expect(combatManagementService.handleCombatStart).not.toHaveBeenCalled();
            expect(server.to).toHaveBeenCalled();
        });
    });

    describe('canUseAction', () => {
        it('should return false if no tile exists at the action position', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(undefined);

            const result = (service as unknown as { canUseAction: (accessCode: string, targetPosition: Coordinate) => boolean }).canUseAction(
                accessCode,
                targetPosition,
            );

            expect(result).toBe(false);
        });

        it('should return false if tile is not a door and no character is on it', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(MOCK_TILE_1);
            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([MOCK_CHARACTER_2]);

            const result = (service as unknown as { canUseAction: (accessCode: string, targetPosition: Coordinate) => boolean }).canUseAction(
                accessCode,
                targetPosition,
            );

            expect(result).toBe(false);
        });

        it('should return true if tile is a closed door', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);

            const result = (service as unknown as { canUseAction: (accessCode: string, targetPosition: Coordinate) => boolean }).canUseAction(
                accessCode,
                targetPosition,
            );

            expect(result).toBe(true);
        });

        it('should return true if a character is on the tile', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(MOCK_TILE_1);
            jest.spyOn(
                service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => boolean },
                'findCharacterOnTile',
            ).mockReturnValue(true);

            const result = (service as unknown as { canUseAction: (accessCode: string, targetPosition: Coordinate) => boolean }).canUseAction(
                accessCode,
                targetPosition,
            );

            expect(result).toBe(true);
        });
    });

    describe('findCharacterOnTile', () => {
        it('should return Character if a character is on the specified tile', () => {
            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([MOCK_CHARACTER_2]);

            const result = (service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => boolean }).findCharacterOnTile(
                accessCode,
                MOCK_CHARACTER_2.position,
            );

            expect(result).toBe(MOCK_CHARACTER_2);
        });

        it('should return undefined if no character is on the specified tile', () => {
            jest.spyOn(gameDataService, 'getPlayerList').mockReturnValue([MOCK_CHARACTER_1]);

            const result = (service as unknown as { findCharacterOnTile: (accessCode: string, position: Coordinate) => boolean }).findCharacterOnTile(
                accessCode,
                MOCK_CHARACTER_2.position,
            );

            expect(result).toBe(undefined);
        });
    });
});
