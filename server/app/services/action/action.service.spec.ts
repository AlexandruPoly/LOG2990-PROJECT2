import { CLOSED_DOOR, OPEN_DOOR } from '@app/mocks/mock-games';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { TimeService } from '@app/services/time/time.service';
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
    const mockCharacter = { id: '1', position: { x: 5, y: 5 } } as Character;
    const mockPlayerList = [mockCharacter];
    const targetPosition: Coordinate = { x: 6, y: 5 };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                {
                    provide: TimeService,
                    useValue: {
                        getCurrentTime: jest.fn().mockReturnValue(0),
                    },
                },
                ActionService,
                {
                    provide: GameViewService,
                    useValue: {
                        getActivePlayerId: jest.fn().mockReturnValue(mockCharacter.id),
                        getPlayerList: jest.fn().mockReturnValue(mockPlayerList),
                        getPlayerByPosition: jest.fn().mockReturnValue(mockCharacter),
                        getGameMapTile: jest.fn().mockReturnValue({ tileType: TileType.ClosedDoor }),
                        getPlayerById: jest.fn().mockReturnValue(mockCharacter),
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
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(CLOSED_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(gameViewService.setGameMapTile).toHaveBeenCalledWith(accessCode, targetPosition, OPEN_DOOR);
        });

        it('should close an open door and emit UpdateMap event', () => {
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(OPEN_DOOR);

            service.actionPerformedOn(server, accessCode, targetPosition, mockCharacter);

            expect(gameViewService.setGameMapTile).toHaveBeenCalledWith(accessCode, targetPosition, CLOSED_DOOR);

            expect(server.to).toHaveBeenCalledWith(accessCode);
        });

        it('should not do anything if tile is not a door or character', () => {
            jest.spyOn(gameViewService, 'getGameMapTile').mockReturnValue(undefined);

            expect(combatManagementService.handleCombatStart).not.toHaveBeenCalled();
            expect(gameViewService.setGameMapTile).not.toHaveBeenCalled();
            expect(server.to).not.toHaveBeenCalled();
        });
    });
});
