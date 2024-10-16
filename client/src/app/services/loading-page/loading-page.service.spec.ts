import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { Player } from '@app/interfaces/player';
import { mockCharacter, mockPlayer } from '@app/mocks/mock-character';
import { mockGame1 } from '@app/mocks/mock-games';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Socket } from 'socket.io-client';

import { LoadingPageService } from './loading-page.service';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
}

describe('LoadingPageService', () => {
    let service: LoadingPageService;
    let socketClientServiceMock: SocketClientServiceMock;

    let routerSpy: jasmine.SpyObj<Router>;
    let socketHelper: SocketTestHelper;
    let spy: jasmine.Spy;
    beforeEach(() => {
        history.pushState({ character: mockCharacter }, '');
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;

        const userServiceMock = jasmine.createSpyObj('UserService', ['getUserId']);
        const routerMock = jasmine.createSpyObj('Router', ['navigate']);

        TestBed.configureTestingModule({
            providers: [
                LoadingPageService,
                { provide: SocketClientService, useValue: socketClientServiceMock },
                { useValue: userServiceMock },
                { provide: Router, useValue: routerMock },
            ],
        });

        service = TestBed.inject(LoadingPageService);
        service.character = mockCharacter;
        routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
    describe('disconnect', () => {
        it('should disconnect the socket', () => {
            spyOn(socketClientServiceMock, 'disconnect');
            service.disconnect();

            expect(socketClientServiceMock.disconnect).toHaveBeenCalled();
        });
    });
    describe('connect', () => {
        it('should connect the socket and join the room if accessCode is present', () => {
            const accessCode = 'test-room';
            history.pushState({ accessCode, player: {} }, '');

            spyOn(socketClientServiceMock, 'isSocketAlive').and.returnValue(false);
            spyOn(socketClientServiceMock, 'connect');
            spyOn(socketClientServiceMock, 'send');

            service.connect();

            expect(socketClientServiceMock.connect).toHaveBeenCalled();
            expect(socketClientServiceMock.send).toHaveBeenCalledWith('joinRoom', { accessCode, player: {} });
        });

        it('should create a room if accessCode is absent', () => {
            history.pushState({ accessCode: '' }, '');
            service.character = mockCharacter;
            spyOn(socketClientServiceMock, 'isSocketAlive').and.returnValue(false);
            spyOn(socketClientServiceMock, 'connect');
            spyOn(socketClientServiceMock, 'send');

            service.connect();

            expect(socketClientServiceMock.connect).toHaveBeenCalled();
            expect(socketClientServiceMock.send).toHaveBeenCalledWith('createRoom', { maxPlayers: 6, player: jasmine.any(Object) });
            expect(service.isAdmin).toBe(true);
        });
    });

    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            const mockState = { character: mockCharacter, gameMap: mockGame1 };
            history.pushState(mockState, '');
            service.character = mockCharacter;
            service.connect();
        });

        it('should set accessCode on roomCreated event', () => {
            const accessCode = '1234';
            socketHelper.peerSideEmit('roomCreated', accessCode);
            expect(service.accessCode).toBe(accessCode);
        });

        it('should set players and sort them by admin status on playerJoined event', () => {
            const players: Player[] = [
                { id: 'player1', isAdmin: false, character: mockCharacter, name: 'Player 1' },
                { id: 'player2', isAdmin: true, character: mockCharacter, name: 'Player 2' },
                { id: 'player1', isAdmin: false, character: mockCharacter, name: 'Player 1' },
            ];

            socketHelper.peerSideEmit('playerJoined', players);
            expect(service.players).toEqual(players);
            expect(service.players[0].id).toBe('player2');
        });

        it('should set isLocked to true on roomLocked event', () => {
            socketHelper.peerSideEmit('roomLocked');
            expect(service.isLocked).toBeTrue();
        });

        it('should set isLocked to false on roomUnlocked event', () => {
            socketHelper.peerSideEmit('roomUnlocked');
            expect(service.isLocked).toBeFalse();
        });

        it('should navigate to /game on gameStarted event', () => {
            socketHelper.peerSideEmit('gameStarted');
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/game'], {
                state: { character: mockCharacter, gameMap: mockGame1 },
            });
        });

        it('should change errorMessage on roomDestroyed event', () => {
            socketHelper.peerSideEmit('roomDestroyed', 'Room was destroyed');
            expect(service.errorMessage).toBe('Room was destroyed');
        });
        it('should change adminErrorMessage on adminFailed event', () => {
            socketHelper.peerSideEmit('adminFailed', 'Room was destroyed');
            expect(service.adminErrorMessage).toBe('Room was destroyed');
        });
        it('should remove player from list on playerLeft event', () => {
            service.players = [
                { id: 'player1', isAdmin: false, character: mockCharacter, name: 'Player 1' },
                { id: 'player2', isAdmin: true, character: mockCharacter, name: 'Player 2' },
            ];

            socketHelper.peerSideEmit('playerLeft', 'player1');
            expect(service.players.length).toBe(1);
            expect(service.players[0].id).toBe('player2');
        });

        it('should remove player from list on kickPlayer event', () => {
            service.players = [
                { id: 'player1', isAdmin: false, character: mockCharacter, name: 'Player 1' },
                { id: 'player2', isAdmin: true, character: mockCharacter, name: 'Player 2' },
            ];

            socketHelper.peerSideEmit('kickPlayer', 'player1');
            expect(service.players.length).toBe(1);
            expect(service.players[0].id).toBe('player2');
        });

        it('should set errorMessage on playerKicked event', () => {
            socketHelper.peerSideEmit('playerKicked', 'You have been kicked');
            expect(service.errorMessage).toBe('You have been kicked');
        });
    });
    describe('send', () => {
        beforeEach(() => {
            spy = spyOn(service.socketClientService, 'send');
        });
        describe('lockRoom', () => {
            it('should send lock event went lockRoom is called and isLocked is false', () => {
                const eventName = 'lockRoom';
                const accessCode = 'test';
                service.isLocked = false;
                service.accessCode = accessCode;
                service.lockRoom();
                expect(spy).toHaveBeenCalledWith(eventName, accessCode);
                service.accessCode = '';
                service.accessCode = '';
            });
            it('should send unlock event went lockRoom is called and isLocked is true', () => {
                const eventName = 'unlockRoom';
                const accessCode = 'test';
                service.accessCode = accessCode;
                service.isLocked = true;
                service.lockRoom();
                expect(spy).toHaveBeenCalledWith(eventName, accessCode);
                service.accessCode = '';
            });
        });
        describe('startGame', () => {
            it('should send "startGame" event with accessCode', () => {
                const accessCode = 'test-access-code';
                service.accessCode = accessCode;

                service.startGame();

                expect(spy).toHaveBeenCalledWith('startGame', accessCode);
                service.accessCode = '';
            });
        });
        describe('kickPlayer', () => {
            it('should send "kickPlayer" event with playerId', () => {
                service.selectedPlayer = mockPlayer;
                service.kickPlayer();
                expect(spy).toHaveBeenCalledWith('kickPlayer', { accessCode: service.accessCode, playerId: mockPlayer.id });
                expect(service.selectedPlayer).toBeNull();
            });
        });
    });
    describe('selectPlayer', () => {
        it('should set selectedPlayer if client is admin and selectedplayer isnt', () => {
            service.isAdmin = true;
            service.selectPlayer(mockPlayer);
            expect(service.selectedPlayer).toBe(mockPlayer);
        });
        it('should not set selectedPlayer if selectedplayer is admin', () => {
            service.isAdmin = true;
            mockPlayer.isAdmin = true;
            service.selectPlayer(mockPlayer);
            mockPlayer.isAdmin = false;
            expect(service.selectedPlayer).toBeUndefined();
        });
    });
    describe('clearError', () => {
        it('should clear errorMessage and navigate to /join if errorMessage is present', () => {
            service.errorMessage = 'error';
            service.clearError();
            expect(service.errorMessage).toBeNull();
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/join']);
        });
        it('should clear adminErrorMessage if present', () => {
            service.adminErrorMessage = 'error';
            service.clearError();
            expect(service.adminErrorMessage).toBeNull();
        });
    });
    describe('goBackToMenu', () => {
        it('should call disconnect and navigate to "/"', () => {
            spyOn(service, 'disconnect');
            service.goBackToMenu();
            expect(service.disconnect).toHaveBeenCalled();
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
        });
    });
});
