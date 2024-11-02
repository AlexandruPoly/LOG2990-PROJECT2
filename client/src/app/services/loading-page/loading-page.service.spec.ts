import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SocketTestHelper } from '@app/classes/socket-test-helper';
import { MOCK_ADMIN, MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3 } from '@app/mocks/mock-character';
import { MOCK_GAME_1, MOCK_GAME_3 } from '@app/mocks/mock-games';
import { ErrorService } from '@app/services/error/error.service';
import { ItemService } from '@app/services/item/item.service';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';
import { ChatAndLogsSocketService } from '@app/services/room-socket/chat-and-logs-socket.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { SocketEvent } from '@common/cons-socket-events';
import { Socket } from 'socket.io-client';

class SocketClientServiceMock extends SocketClientService {
    override connect() {} // eslint-disable-line
    override disconnect() {} // eslint-disable-line
}

describe('LoadingPageService', () => {
    let service: LoadingPageService;
    let socketClientServiceMock: SocketClientServiceMock;
    let errorMessageServiceMock: jasmine.SpyObj<ErrorService>;
    let routerSpy: jasmine.SpyObj<Router>;
    let socketHelper: SocketTestHelper;
    let socketClientServiceSpy: jasmine.Spy;
    let itemService: jasmine.SpyObj<ItemService>;
    let chatAndLogsService: jasmine.SpyObj<ItemService>;

    beforeEach(() => {
        history.pushState({ character: MOCK_CHARACTER_1 }, '');
        socketHelper = new SocketTestHelper();
        socketClientServiceMock = new SocketClientServiceMock();
        socketClientServiceMock.socket = socketHelper as unknown as Socket;

        const routerMock = jasmine.createSpyObj('Router', ['navigate']);
        const errorServiceMock = jasmine.createSpyObj('ErrorService', ['showError']);
        itemService = jasmine.createSpyObj('ItemService', ['getSpawnPointAndItemNumber']);
        chatAndLogsService = jasmine.createSpyObj('ChatAndLogsService', ['disconnect']);

        TestBed.configureTestingModule({
            providers: [
                LoadingPageService,
                { provide: SocketClientService, useValue: socketClientServiceMock },
                { provide: Router, useValue: routerMock },
                { provide: ErrorService, useValue: errorServiceMock },
                { provide: ItemService, useValue: itemService },
                { provide: ChatAndLogsSocketService, useValue: chatAndLogsService },
            ],
        });

        service = TestBed.inject(LoadingPageService);
        service.character = MOCK_CHARACTER_1;
        routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
        errorMessageServiceMock = TestBed.inject(ErrorService) as jasmine.SpyObj<ErrorService>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('connect', () => {
        beforeEach(() => {
            service.characterList = [MOCK_CHARACTER_1, MOCK_CHARACTER_2];
        });

        it('should connect the socket and join the room if accessCode is present', async () => {
            const accessCode = 'test-room';
            history.pushState({ accessCode, character: MOCK_CHARACTER_2 }, '');

            spyOn(socketClientServiceMock, 'isSocketAlive').and.returnValue(false);
            spyOn(socketClientServiceMock, 'connect');
            spyOn(socketClientServiceMock, 'send');

            service.connect();

            expect(socketClientServiceMock.connect).toHaveBeenCalled();
            expect(socketClientServiceMock.send).toHaveBeenCalledWith(SocketEvent.GameViewInit, { accessCode });
            expect(socketClientServiceMock.send).toHaveBeenCalledWith(SocketEvent.JoinRoom, {
                accessCode,
                character: MOCK_CHARACTER_2,
            });
            expect(service.isAdmin).toBe(false);
        });

        it('should create a room if accessCode is absent', () => {
            const maxPlayers = 2;
            history.pushState({ character: MOCK_CHARACTER_1, gameMap: MOCK_GAME_3 }, '');

            spyOn(socketClientServiceMock, 'isSocketAlive').and.returnValue(false);
            spyOn(socketClientServiceMock, 'connect');
            spyOn(socketClientServiceMock, 'send');
            itemService.getSpawnPointAndItemNumber.and.returnValue(maxPlayers);

            service.connect();

            expect(socketClientServiceMock.connect).toHaveBeenCalled();

            expect(socketClientServiceMock.send).toHaveBeenCalledWith(SocketEvent.CreateRoom, {
                maxPlayers,
                character: { ...MOCK_CHARACTER_1, isAdmin: true },
            });

            expect(service.isAdmin).toBe(true);
        });
    });

    describe('configureBaseSocketFeatures', () => {
        beforeEach(() => {
            const mockState = { character: MOCK_CHARACTER_1, gameMap: MOCK_GAME_1 };
            history.pushState(mockState, '');
            service.characterList = [MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3];
            service.connect();
        });

        it('should set accessCode on roomCreated event', () => {
            const accessCode = '1234';
            socketHelper.peerSideEmit('roomCreated', accessCode);
            expect(service.accessCode).toBe(accessCode);
        });

        it('should set players and sort them by admin status on playerJoined event', () => {
            const players: Character[] = [MOCK_CHARACTER_1, MOCK_ADMIN, MOCK_CHARACTER_1];

            socketHelper.peerSideEmit(SocketEvent.PlayerJoined, players);
            expect(service.characterList).toEqual(players);
            expect(service.characterList[0].isAdmin).toBe(true);
            expect(service.characterList[1].isAdmin).toBe(false);
        });

        it('should lock room if room is full on playerJoined event', () => {
            spyOn(service, 'lockRoom').and.callThrough();
            const players: Character[] = [MOCK_CHARACTER_1, MOCK_CHARACTER_1, MOCK_CHARACTER_1, MOCK_ADMIN];
            service.maxPlayers = 4;
            service.isLocked = false;

            socketHelper.peerSideEmit(SocketEvent.PlayerJoined, players);

            expect(service.lockRoom).toHaveBeenCalled();
        });

        it('should set isLocked to true on roomLocked event', () => {
            socketHelper.peerSideEmit(SocketEvent.RoomLocked);
            expect(service.isLocked).toBeTrue();
        });

        it('should set isLocked to false on roomUnlocked event', () => {
            socketHelper.peerSideEmit(SocketEvent.RoomUnlocked);
            expect(service.isLocked).toBeFalse();
        });

        it('should navigate to /game on gameStarted event', () => {
            history.pushState({ accessCode: '', character: MOCK_CHARACTER_1 }, '');

            history.replaceState({ ...history.state, gameMap: MOCK_GAME_1 }, '');

            service.connect();
            socketHelper.peerSideEmit(SocketEvent.GameStarted);
            service.isAdmin = true;
            MOCK_CHARACTER_1.isAdmin = true;
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/game'], {
                state: {
                    character: MOCK_CHARACTER_1,
                    gameMap: MOCK_GAME_1,
                    characterList: [MOCK_CHARACTER_1, MOCK_CHARACTER_2, MOCK_CHARACTER_3],
                    accessCode: service.accessCode,
                },
            });
            MOCK_CHARACTER_1.isAdmin = false;
            service.isAdmin = false;
        });

        it('should change errorMessage on roomDestroyed event', () => {
            socketHelper.peerSideEmit(SocketEvent.RoomDestroyed, 'Room was destroyed');
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/join']);
            expect(errorMessageServiceMock.showError).toHaveBeenCalledWith('Room was destroyed');
        });

        it('should change showError on adminFailed event', () => {
            socketHelper.peerSideEmit(SocketEvent.AdminFailed, 'Room was destroyed');
            expect(errorMessageServiceMock.showError).toHaveBeenCalledWith('Room was destroyed');
        });

        it('should remove player from list on playerLeft event', () => {
            service.characterList = [MOCK_CHARACTER_1, MOCK_CHARACTER_2];

            socketHelper.peerSideEmit(SocketEvent.PlayerLeft, { playerId: '123' });
            expect(service.characterList.length).toBe(1);
            expect(service.characterList[0].id).toBe('234');
        });

        it('should remove player from list on kickPlayer event', () => {
            service.characterList = [MOCK_CHARACTER_1, MOCK_CHARACTER_2];

            socketHelper.peerSideEmit(SocketEvent.KickPlayer, '123');
            expect(service.characterList.length).toBe(1);
            expect(service.characterList[0].id).toBe('234');
        });

        it('should set errorMessage on playerKicked event', () => {
            socketHelper.peerSideEmit(SocketEvent.PlayerKicked, 'You have been kicked');
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/join']);
            expect(errorMessageServiceMock.showError).toHaveBeenCalledWith('You have been kicked');
        });

        it('should set gameMap on gameViewInitialized event', () => {
            socketHelper.peerSideEmit(SocketEvent.GameViewInitialized, MOCK_GAME_1);
            expect(service.gameMap).toBe(MOCK_GAME_1);
        });

        it('should calculate max players for non admins on gameViewInitialized event', () => {
            service.isAdmin = false;

            socketHelper.peerSideEmit(SocketEvent.GameViewInitialized, MOCK_GAME_1);

            expect(itemService.getSpawnPointAndItemNumber).toHaveBeenCalledWith(MOCK_GAME_1.mapSize);
        });
    });
    describe('send', () => {
        beforeEach(() => {
            socketClientServiceSpy = spyOn(service.socketClientService, 'send');
        });
        describe('lockRoom', () => {
            it('should send lock event went lockRoom is called and isLocked is false', () => {
                const accessCode = 'test';
                service.isLocked = false;
                service.accessCode = accessCode;
                service.lockRoom();
                expect(socketClientServiceSpy).toHaveBeenCalledWith(SocketEvent.LockRoom, accessCode);
                service.accessCode = '';
                service.accessCode = '';
            });
            it('should send unlock event went lockRoom is called and isLocked is true', () => {
                const accessCode = 'test';
                service.accessCode = accessCode;
                service.isLocked = true;
                service.lockRoom();
                expect(socketClientServiceSpy).toHaveBeenCalledWith(SocketEvent.UnlockRoom, accessCode);
                service.accessCode = '';
            });
        });
        describe('startGame', () => {
            it('should send "startGame" event with accessCode', () => {
                const accessCode = 'test-access-code';
                service.accessCode = accessCode;

                service.startGame();

                expect(socketClientServiceSpy).toHaveBeenCalledWith(SocketEvent.StartGame, accessCode);
                service.accessCode = '';
            });
        });
        describe('kickPlayer', () => {
            it('should send "kickPlayer" event with playerId', () => {
                service.selectedPlayer = MOCK_CHARACTER_1;
                service.kickPlayer();
                expect(socketClientServiceSpy).toHaveBeenCalledWith(SocketEvent.KickPlayer, {
                    accessCode: service.accessCode,
                    playerId: MOCK_CHARACTER_1.id,
                });
                expect(service.selectedPlayer).toBeNull();
            });
        });
    });
    describe('selectPlayer', () => {
        it('should set selectedPlayer if client is admin and selectedplayer isnt', () => {
            service.isAdmin = true;
            service.selectPlayer(MOCK_CHARACTER_2);
            expect(service.selectedPlayer).toBe(MOCK_CHARACTER_2);
        });
        it('should not set selectedPlayer if selectedPlayer is admin', () => {
            service.isAdmin = true;
            MOCK_CHARACTER_1.isAdmin = true;
            service.selectPlayer(MOCK_CHARACTER_1);
            MOCK_CHARACTER_1.isAdmin = false;
            expect(service.selectedPlayer).toBeUndefined();
        });
    });
    describe('goBackToJoin', () => {
        it('should call disconnect and navigate to "/join"', () => {
            spyOn(service, 'disconnect');
            service.goBackToJoin();
            expect(service.disconnect).toHaveBeenCalled();
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/join']);
        });
    });

    describe('disconnect', () => {
        it('should disconnect socket and chat', () => {
            spyOn(service.socketClientService, 'disconnect');
            service.disconnect();
            expect(service.socketClientService.disconnect).toHaveBeenCalled();
            expect((service as unknown).chatAndLogsService.disconnect).toHaveBeenCalled();
        });
    });
});
