import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { ErrorService } from '@app/services/error/error.service';
import { SocketClientService } from '@app/services/room-socket/socket-client.service';
import { Character } from '@common/character';
import { Skin } from '@common/skin';
import { of } from 'rxjs';
import { JoinPageService } from './join-page.service';

describe('JoinPageService', () => {
    let service: JoinPageService;
    let socketClientService: jasmine.SpyObj<SocketClientService>;
    let errorService: jasmine.SpyObj<ErrorService>;
    let router: jasmine.SpyObj<Router>;
    let dialog: jasmine.SpyObj<MatDialog>;

    beforeEach(() => {
        const socketClientServiceSpy = jasmine.createSpyObj('SocketClientService', ['connect', 'disconnect', 'send', 'on']);
        const errorServiceSpy = jasmine.createSpyObj('ErrorService', ['errorMessage']);
        errorServiceSpy.errorMessage = { set: jasmine.createSpy('set') };
        const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
        const dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

        TestBed.configureTestingModule({
            providers: [
                JoinPageService,
                { provide: SocketClientService, useValue: socketClientServiceSpy },
                { provide: ErrorService, useValue: errorServiceSpy },
                { provide: Router, useValue: routerSpy },
                { provide: MatDialog, useValue: dialogSpy },
            ],
        });

        service = TestBed.inject(JoinPageService);
        socketClientService = TestBed.inject(SocketClientService) as jasmine.SpyObj<SocketClientService>;
        errorService = TestBed.inject(ErrorService) as jasmine.SpyObj<ErrorService>;
        router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
        dialog = TestBed.inject(MatDialog) as jasmine.SpyObj<MatDialog>;

        socketClientService.on.and.callFake(jasmine.createSpy());
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should connect to socket and join room successfully', async () => {
        socketClientService.send.and.callFake((event, data, callback) => {
            if (callback) callback({ success: true, reason: '' });
        });

        const result = await service.joinRoom('test-access-code');
        expect(result).toBeTrue();
        expect(socketClientService.connect).toHaveBeenCalled();
    });

    it('should handle room join failure and set error message', async () => {
        socketClientService.send.and.callFake((event, data, callback) => {
            if (callback) callback({ success: false, reason: 'Room not joinable' });
        });

        const result = await service.joinRoom('test-access-code');
        expect(result).toBeFalse();
        expect(socketClientService.disconnect).toHaveBeenCalled();
        expect(errorService.errorMessage.set).toHaveBeenCalledWith('Room not joinable');
    });

    it('should open character creation dialog and navigate to loading page on close if room is still joinable', async () => {
        const dialogRefSpy = jasmine.createSpyObj({
            afterClosed: of({ character: {} as Character }),
            backdropClick: of({ skin: {} as Skin }),
            close: {},
        });
        dialog.open.and.returnValue(dialogRefSpy);
        spyOn(service, 'isRoomJoinable').and.resolveTo(true);

        await service.createCharacter();

        expect(dialog.open).toHaveBeenCalledWith(CharacterCreationDialogComponent);
        expect(router.navigate).toHaveBeenCalledWith(['/loading'], { state: { character: {}, accessCode: undefined } });
        expect(socketClientService.disconnect).toHaveBeenCalled();
    });

    it('should navigate to loading page with character and access code', () => {
        const character = { id: 'test-character' } as Character;
        service['accessCode'] = 'test-access-code';
        service.goToLoadingPage({ character });
        expect(router.navigate).toHaveBeenCalledWith(['/loading'], { state: { character, accessCode: 'test-access-code' } });
        expect(socketClientService.disconnect).toHaveBeenCalled();
    });
});
