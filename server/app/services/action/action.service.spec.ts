import { CLOSED_DOOR, OPEN_DOOR } from '@app/mocks/mock-games';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { Character } from '@common/character';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Test, TestingModule } from '@nestjs/testing';
import { Server } from 'socket.io';
import { ActionService } from './action.service';

describe('ActionService', () => {
    let service: ActionService;
    let gameViewService: GameViewService;
    let combatManagementService: CombatManagementService;
    let server: Server;

    const accessCode = 'test-access-code';
    const mockCharacter = { id: '1', position: { x: 5, y: 5 } } as unknown as Character;
    const mockPlayerList = [mockCharacter];
    const targetPosition: Coordinate = { x: 6, y: 5 };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ActionService,
                {
                    provide: GameViewService,
                    useValue: {
                        getActivePlayerId: jest.fn().mockReturnValue(mockCharacter.id),
                        getPlayerList: jest.fn().mockReturnValue(mockPlayerList),
                        getPlayerByPosition: jest.fn().mockReturnValue(mockCharacter),
                        getGameMapTile: jest.fn().mockReturnValue({ tileType: TileType.ClosedDoor }),
                        setGameMapTile: jest.fn(),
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
        gameViewService = module.get<GameViewService>(GameViewService);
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

    describe('actionPerformedOn', () => {
        it('should start combat if character is on target tile', () => {
            jest.spyOn(service as any, 'isCharacterOnTile').mockReturnValue(true);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(combatManagementService.handleCombatStart).toHaveBeenCalledWith(accessCode, mockCharacter, mockCharacter, server);
            expect(server.to).not.toHaveBeenCalledWith(accessCode);
        });

        it('should open a closed door and emit UpdateMap event', () => {
            jest.spyOn(service as any, 'isCharacterOnTile').mockReturnValue(false);
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(gameViewService.setGameMapTile).toHaveBeenCalledWith(accessCode, targetPosition, OPEN_DOOR);
        });

        it('should close an open door and emit UpdateMap event', () => {
            jest.spyOn(service as any, 'isCharacterOnTile').mockReturnValue(false);
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(OPEN_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(gameViewService.setGameMapTile).toHaveBeenCalledWith(accessCode, targetPosition, CLOSED_DOOR);

            expect(server.to).toHaveBeenCalledWith(accessCode);
        });
    });

    describe('Private methods (indirectly tested)', () => {
        it('canUseAction should return true if tile is a door or has a character', () => {
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);
            jest.spyOn(service as any, 'isCharacterOnTile').mockReturnValue(false);

            const result = (service as any).canUseAction(accessCode, targetPosition);

            expect(result).toBe(true);
        });

        it('isCharacterOnTile should return true if character is on specified tile', () => {
            const result = (service as any).isCharacterOnTile(accessCode, { x: 5, y: 5 });

            expect(result).toBe(true);
        });
    });
});
