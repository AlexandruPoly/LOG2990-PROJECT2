import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { Character } from '@app/interfaces/character';
import { GameMap } from '@app/interfaces/game-map';
import { mockAdmin, mockCharacter1, mockCharacter2, mockCharacter3 } from '@app/mocks/mock-character';
import { mockGame1, mockGame3 } from '@app/mocks/mock-games';
import { ErrorService } from '@app/services/error/error.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Socket } from 'socket.io-client';
import { LoadingPageService } from './loading-page.service';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
}

describe('LoadingPageService', () => {
    let service: LoadingPageService;
    let socketClientServiceMock: SocketClientServiceMock;
    let errorMessageServiceMock: jasmine.SpyObj<ErrorService>;
    let routerSpy: jasmine.SpyObj<Router>;
    let socketHelper: SocketTestHelper;

    let spy: jasmine.Spy;
    beforeEach(() => {
        history.pushState({ character: mockCharacter1 }, '');
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;

        const routerMock = jasmine.createSpyObj('Router', ['navigate']);
        const errorServiceMock = jasmine.createSpyObj('ErrorService', ['showError']);

        TestBed.configureTestingModule({
            providers: [
                LoadingPageService,
                { provide: SocketClientService, useValue: socketClientServiceMock },
                { provide: Router, useValue: routerMock },
                { provide: ErrorService, useValue: errorServiceMock },
            ],
        });

        service = TestBed.inject(LoadingPageService);
        service.character = mockCharacter1;
        routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
        errorMessageServiceMock = TestBed.inject(ErrorService) as jasmine.SpyObj<ErrorService>;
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
        beforeEach(() => {
            service.characterList = [mockCharacter1, mockCharacter2];
        });
        it('should connect the socket and join the room if accessCode is present', () => {
            const accessCode = 'test-room';
            history.pushState({ accessCode, character: mockCharacter2 }, '');
            spyOn(socketClientServiceMock, 'isSocketAlive').and.returnValue(false);
            spyOn(socketClientServiceMock, 'connect');
            spyOn(socketClientServiceMock, 'send');

            service.connect();
            expect(socketClientServiceMock.connect).toHaveBeenCalled();
            expect(socketClientServiceMock.send).toHaveBeenCalledWith('gameViewInit', null);
            expect(socketClientServiceMock.send).toHaveBeenCalledWith('joinRoom', {
                accessCode,
                character: mockCharacter2,
            });
            expect(service.isAdmin).toBe(false);
        });

        it('should create a room if accessCode is absent', () => {
            history.pushState({ character: mockCharacter1, gameMap: mockGame3 }, '');
            spyOn(socketClientServiceMock, 'isSocketAlive').and.returnValue(false);
            spyOn(socketClientServiceMock, 'connect');
            spyOn(socketClientServiceMock, 'send');
            service.connect();

            expect(socketClientServiceMock.connect).toHaveBeenCalled();
            expect(socketClientServiceMock.send).toHaveBeenCalledWith('gameViewInit', mockGame3);
            mockCharacter1.isAdmin = true;
            expect(socketClientServiceMock.send).toHaveBeenCalledWith('createRoom', {
                maxPlayers: 2,
                character: mockCharacter1,
            });
            mockCharacter1.isAdmin = false;
            expect(service.isAdmin).toBe(true);
        });
    });

    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            const mockState = { character: mockCharacter1, gameMap: mockGame1 };
            history.pushState(mockState, '');
            service.characterList = [mockCharacter1, mockCharacter2, mockCharacter3];
            service.connect();
        });

        it('should set accessCode on roomCreated event', () => {
            const accessCode = '1234';
            socketHelper.peerSideEmit('roomCreated', accessCode);
            expect(service.accessCode).toBe(accessCode);
        });

        it('should set players and sort them by admin status on playerJoined event', () => {
            const players: Character[] = [mockCharacter1, mockCharacter2, mockAdmin];

            socketHelper.peerSideEmit('playerJoined', players);
            expect(service.characterList).toEqual(players);
            expect(service.characterList[0].id).toBe('345');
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
            history.pushState({ accessCode: '', character: mockCharacter1 }, '');
            const mockGameMap: GameMap = { mapSize: 10 } as GameMap;
            history.replaceState({ ...history.state, gameMap: mockGameMap }, '');

            service.connect();
            socketHelper.peerSideEmit('gameStarted');
            service.isAdmin = true;
            mockCharacter1.isAdmin = true;
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/game'], {
                state: {
                    character: mockCharacter1,
                    gameMap: mockGame1,
                    characterList: [mockCharacter1, mockCharacter2, mockCharacter3],
                    accessCode: service.accessCode,
                },
            });
            mockCharacter1.isAdmin = false;
            service.isAdmin = false;
        });

        it('should change errorMessage on roomDestroyed event', () => {
            socketHelper.peerSideEmit('roomDestroyed', 'Room was destroyed');
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/join']);
            expect(errorMessageServiceMock.showError).toHaveBeenCalledWith('Room was destroyed');
        });
        it('should change showError on adminFailed event', () => {
            socketHelper.peerSideEmit('adminFailed', 'Room was destroyed');
            expect(errorMessageServiceMock.showError).toHaveBeenCalledWith('Room was destroyed');
        });
        it('should remove player from list on playerLeft event', () => {
            service.characterList = [mockCharacter1, mockCharacter2];

            socketHelper.peerSideEmit('playerLeft', '123');
            expect(service.characterList.length).toBe(1);
            expect(service.characterList[0].id).toBe('234');
        });

        it('should remove player from list on kickPlayer event', () => {
            service.characterList = [mockCharacter1, mockCharacter2];

            socketHelper.peerSideEmit('kickPlayer', '123');
            expect(service.characterList.length).toBe(1);
            expect(service.characterList[0].id).toBe('234');
        });

        it('should set errorMessage on playerKicked event', () => {
            socketHelper.peerSideEmit('playerKicked', 'You have been kicked');
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/join']);
            expect(errorMessageServiceMock.showError).toHaveBeenCalledWith('You have been kicked');
        });
        it('should set gameMap on gameViewInitialized event', () => {
            socketHelper.peerSideEmit('gameViewInitialized', mockGame1);
            expect(service.gameMap).toBe(mockGame1);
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
                service.selectedPlayer = mockCharacter1;
                service.kickPlayer();
                expect(spy).toHaveBeenCalledWith('kickPlayer', { accessCode: service.accessCode, playerId: mockCharacter1.id });
                expect(service.selectedPlayer).toBeNull();
            });
        });
    });
    describe('selectPlayer', () => {
        it('should set selectedPlayer if client is admin and selectedplayer isnt', () => {
            service.isAdmin = true;
            service.selectPlayer(mockCharacter2);
            expect(service.selectedPlayer).toBe(mockCharacter2);
        });
        it('should not set selectedPlayer if selectedplayer is admin', () => {
            service.isAdmin = true;
            mockCharacter1.isAdmin = true;
            service.selectPlayer(mockCharacter1);
            mockCharacter1.isAdmin = false;
            expect(service.selectedPlayer).toBeUndefined();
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
