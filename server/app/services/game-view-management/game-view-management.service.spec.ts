import { GameMap } from '@app/interfaces/game-map';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { mockSocket } from '@app/mocks/mock-socket';
import { ActionService } from '@app/services/action/action.service';
import { CombatManagementService } from '@app/services/combat-management/combat-management.service';
import { GameViewService } from '@app/services/game-view/game-view.service';
import { MovementService } from '@app/services/movement/movement.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { TurnManagementService } from '@app/services/turn-management/turn-management.service';
import { SocketEvent } from '@common/cons-socket-events';
import { Test, TestingModule } from '@nestjs/testing';
import { Socket } from 'socket.io';
import { GameViewManagementService } from './game-view-management.service';

describe('GameViewManagementService', () => {
    let service: GameViewManagementService;
    let gameViewService: GameViewService;
    const accessCode = 'test-access-code';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GameViewManagementService,
                {
                    provide: ActionService,
                    useValue: {
                        isActionPossible: jest.fn(),
                    },
                },
                {
                    provide: GameViewService,
                    useValue: {
                        initializeGameData: jest.fn(),
                        getGameMap: jest.fn().mockReturnValue(MOCK_GAME_1),
                    },
                },
                {
                    provide: MovementService,
                    useValue: {
                        calculateReachableTilesWithPaths: jest.fn(),
                    },
                },
                {
                    provide: TimeService,
                    useValue: {
                        getCurrentTime: jest.fn(),
                    },
                },
                {
                    provide: TurnManagementService,
                    useValue: {
                        handleEndTurn: jest.fn(),
                    },
                },
                {
                    provide: TimerService,
                    useValue: {
                        pauseTurnTimer: jest.fn(),
                        resumeTimer: jest.fn(),
                    },
                },
                {
                    provide: CombatManagementService,
                    useValue: {
                        someMethod: jest.fn(),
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

    describe('initializeGameData', () => {
        it('should initialize game data and emit GameViewInitialized event', () => {
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;
            const gameMap: GameMap = MOCK_GAME_1;

            service.initializeGameData(client, accessCode, gameMap);

            expect(gameViewService.initializeGameData).toHaveBeenCalledWith(accessCode, gameMap);
            expect(client.emit).toHaveBeenCalledWith(SocketEvent.GameViewInitialized, MOCK_GAME_1);
        });

        it('should emit GameViewInitialized event without setting game map if not provided', () => {
            const client = { ...mockSocket, emit: jest.fn() } as unknown as Socket;

            service.initializeGameData(client, accessCode, null);

            expect(gameViewService.initializeGameData).not.toHaveBeenCalled();
            expect(client.emit).toHaveBeenCalledWith(SocketEvent.GameViewInitialized, MOCK_GAME_1);
        });
    });
});
