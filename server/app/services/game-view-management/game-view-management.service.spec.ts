import { Test, TestingModule } from '@nestjs/testing';
import { GameViewManagementService } from './game-view-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { Socket } from 'socket.io';
import { GameMap } from '@app/interfaces/game-map';
import { mockSocket } from '@app/mocks/mock-socket';
import { mockSocketEvents } from '@app/mocks/mock-socket-events';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';

describe('GameViewManagementService', () => {
    let service: GameViewManagementService;
    let gameViewService: GameViewService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameViewManagementService,
                {
                    provide: GameViewService,
                    useValue: {
                        setGameMap: jest.fn(),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_1),
                    },
                },
            ],
        }).compile();

        service = module.get<GameViewManagementService>(GameViewManagementService);
        gameViewService = module.get<GameViewService>(GameViewService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('initializeGameView', () => {
        it('should set the game map and emit GameViewInitialized event', () => {
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;
            const gameMap: GameMap = MOCK_GAME_1;

            service.initializeGameView(client, gameMap);

            expect(gameViewService.setGameMap).toHaveBeenCalledWith(gameMap);
            expect(gameViewService.getGameMap).toHaveBeenCalled();
            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.gameViewInitialized, gameMap);
        });

        it('should emit GameViewInitialized event without setting game map if not provided', () => {
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.initializeGameView(client, null);

            expect(gameViewService.setGameMap).not.toHaveBeenCalled();
            expect(gameViewService.getGameMap).toHaveBeenCalled();
            expect(client.emit).toHaveBeenCalledWith(mockSocketEvents.gameViewInitialized, MOCK_GAME_1);
        });
    });
});
