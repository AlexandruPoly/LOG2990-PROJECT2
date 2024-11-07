import { CoordinateDto } from '@app/controllers/game/dto/coordinate.dto';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { ActionService } from '@app/services/action/action.service';
import { GameViewService } from '@app/services/game-data/game-data.service';
import { TimeService } from '@app/services/time/time.service';
import { TimerService } from '@app/services/timer/timer.service';
import { LogMessage } from '@common/cons-log';
import { SocketEvent } from '@common/cons-socket-events';
import { Test, TestingModule } from '@nestjs/testing';
import { Server, Socket } from 'socket.io';
import { TurnManagementService } from './turn-management.service';

jest.mock('@app/services/game-view/game-view.service');
jest.mock('@app/services/timer/timer.service');
jest.mock('@app/services/time/time.service');
jest.mock('@app/services/action/action.service');

describe('TurnManagementService', () => {
    let service: TurnManagementService;
    let gameViewService: GameViewService;
    let timerService: TimerService;
    let timeService: TimeService;
    let actionService: ActionService;

    let mockClient: Socket;
    let mockServer: Partial<Server>;

    const MOCK_ACCESS_CODE = 'room-123';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [TurnManagementService, GameViewService, TimerService, TimeService, ActionService],
        }).compile();

        service = module.get<TurnManagementService>(TurnManagementService);
        gameViewService = module.get<GameViewService>(GameViewService);
        timerService = module.get<TimerService>(TimerService);
        timeService = module.get<TimeService>(TimeService);
        actionService = module.get<ActionService>(ActionService);

        mockClient = { emit: jest.fn() } as unknown as Socket;
        mockServer = { to: jest.fn().mockReturnValue({ emit: jest.fn() }) };
    });

    it('should handle start break', () => {
        service.handleStartBreak(mockClient, mockServer as Server, MOCK_ACCESS_CODE);

        expect(gameViewService.resetPlayerMovementLeft).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(mockServer.to).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(mockServer.to(MOCK_ACCESS_CODE).emit).toHaveBeenCalledWith(
            SocketEvent.SetActivePlayer,
            expect.objectContaining({ isBetweenTurns: true }),
        );
        expect(timerService.startBreakTimer).toHaveBeenCalledWith(MOCK_ACCESS_CODE, mockServer);
    });

    it('should handle end turn', () => {
        service.handleEndTurn(mockClient, mockServer as Server, MOCK_ACCESS_CODE);

        expect(gameViewService.resetPlayerMovementLeft).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(mockClient.emit).toHaveBeenCalledWith(SocketEvent.EndTurn);
        expect(gameViewService.changePlayerTurn).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(gameViewService.resetPlayerMovementLeft).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
    });

    it('should handle start turn', () => {
        jest.spyOn(gameViewService, 'getActivePlayer').mockReturnValue(MOCK_CHARACTER_1);
        jest.spyOn(actionService, 'isActionPossible').mockReturnValue([
            { x: 1, y: 1 },
            { x: 2, y: 2 },
        ] as CoordinateDto[]);

        service.handleStartTurn(mockClient, mockServer as Server, MOCK_ACCESS_CODE);

        expect(timerService.startTurnTimer).toHaveBeenCalledWith(MOCK_ACCESS_CODE, mockServer);
        expect(gameViewService.getActivePlayer).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(gameViewService.resetPlayerMovementLeft).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(actionService.isActionPossible).toHaveBeenCalledWith(MOCK_ACCESS_CODE);
        expect(mockClient.emit).toHaveBeenCalledWith(SocketEvent.possibleActions, [
            { x: 1, y: 1 },
            { x: 2, y: 2 },
        ]);
        expect(mockServer.to(MOCK_ACCESS_CODE).emit).toHaveBeenCalledWith(SocketEvent.StartTurn, false);
        expect(mockServer.to(MOCK_ACCESS_CODE).emit).toHaveBeenCalledWith(SocketEvent.LogMessage, {
            sentTime: timeService.getCurrentTime(),
            message: LogMessage.StartTurn,
            userName: MOCK_CHARACTER_1.name,
        });
    });
});
