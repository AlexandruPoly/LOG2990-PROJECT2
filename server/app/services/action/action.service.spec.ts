import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { CLOSED_DOOR, MOCK_TILE_1, OPEN_DOOR } from '@app/mocks/mock-games';
import { CombatManagementService } from '@app/services/combat/combat-management.service';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { Character } from '@common/character';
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
    const mockCharacter = { id: '1', position: { x: 5, y: 5 } } as Character;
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
                        getCurrentTime: jest.fn(),
                        getActivePlayer: jest.fn().mockReturnValue(mockCharacter),
                        setGameMapTile: jest.fn(),
                        setPlayerList: jest.fn(),
                        getGameMap: jest.fn(),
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
                { x: 4, y: 5 },
                { x: 6, y: 5 },
                { x: 5, y: 4 },
                { x: 5, y: 6 },
            ]);
        });
    });

    describe('actionPerformedOn', () => {
        it('should open a closed door and emit UpdateMap event', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(gameDataService.setGameMapTile).toHaveBeenCalledWith(accessCode, targetPosition, OPEN_DOOR);
        });

        it('should close an open door and emit UpdateMap event', () => {
            jest.spyOn(gameDataService, 'getGameMapTile').mockReturnValue(OPEN_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(gameDataService.setGameMapTile).toHaveBeenCalledWith(accessCode, targetPosition, CLOSED_DOOR);

            expect(server.to).toHaveBeenCalledWith(accessCode);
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

            expect(result).toBe(MOCK_CHARACTER_1);
            expect(combatManagementService.handleCombatStart).not.toHaveBeenCalled();
            expect(gameDataService.setGameMapTile).not.toHaveBeenCalled();
            expect(server.to).not.toHaveBeenCalled();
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
