// import { TestBed } from '@angular/core/testing';
// import { MatDialog, MatDialogRef } from '@angular/material/dialog';
// import { Router } from '@angular/router';
// import { SocketTestHelper } from '@app/classes/socket-test-helper';
// import { mockCharacter } from '@app/mocks/mock-character';
// import { SocketClientService } from '@app/services/room-socket/socket-client.service';
// import { of } from 'rxjs';
// import { Socket } from 'socket.io-client';
// import { JoinPageComponent } from './join-page.component';

// class SocketClientServiceMock extends SocketClientService {
//     override connect() {} // eslint-disable-line
// }

// describe('JoinPageComponent', () => {
//     let component: JoinPageComponent;
//     let routerSpy: jasmine.SpyObj<Router>;
//     let dialogSpy: jasmine.SpyObj<MatDialog>;
//     let socketClientServiceMock: SocketClientServiceMock;
//     let socketHelper: SocketTestHelper;

//     beforeEach(() => {
//         const routerMock = jasmine.createSpyObj('Router', ['navigate']);
//         const dialogMock = jasmine.createSpyObj('MatDialog', ['open']);
//         socketHelper = new SocketTestHelper();
//         socketClientServiceMock = new SocketClientServiceMock();
//         socketClientServiceMock.socket = socketHelper as unknown as Socket;

//         TestBed.configureTestingModule({
//             providers: [
//                 JoinPageComponent,
//                 { provide: Router, useValue: routerMock },
//                 { provide: MatDialog, useValue: dialogMock },
//                 { provide: SocketClientService, useValue: socketClientServiceMock },
//             ],
//         });

//         component = TestBed.inject(JoinPageComponent);
//         routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
//         dialogSpy = TestBed.inject(MatDialog) as jasmine.SpyObj<MatDialog>;

//         component.accessCode = 'test-code';
//     });

//     it('should be created', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should open dialog and navigate on successful room join', async () => {
//         spyOn(component.socketClientService, 'isSocketAlive').and.returnValue(true);
//         type CallbackFunction = (response: { success: boolean; reason: string }) => void;
//         const sendSpy = spyOn(component.socketClientService, 'send').and.callFake((event, data, cb: CallbackFunction) => {
//             cb({ success: true, reason: '' });
//         });
//         const dialogRefSpy = { afterClosed: () => of({ character: mockCharacter }) };
//         dialogSpy.open.and.returnValue(dialogRefSpy as unknown as MatDialogRef<unknown>);
//         await component.joinRoom();

//         expect(sendSpy).toHaveBeenCalledWith('isRoomJoinable', 'test-code', jasmine.any(Function));
//         expect(dialogSpy.open).toHaveBeenCalled();
//         expect(routerSpy.navigate).toHaveBeenCalledWith(['/loading'], {
//             state: {
//                 character: mockCharacter,
//                 player: {
//                     id: mockCharacter.id,
//                     name: mockCharacter.name,
//                     character: mockCharacter,
//                     isAdmin: false,
//                 },
//                 accessCode: 'test-code',
//             },
//         });
//     });

//     it('should not open dialog and set error message on unsuccessful room join', async () => {
//         spyOn(component.socketClientService, 'isSocketAlive').and.returnValue(false);
//         type CallbackFunction = (response: { success: boolean; reason: string }) => void;
//         const sendSpy = spyOn(component.socketClientService, 'send').and.callFake((event, data, cb: CallbackFunction) => {
//             cb({ success: false, reason: 'Room full' });
//         });
//         const disconnectSpy = spyOn(component.socketClientService, 'disconnect');

//         await component.joinRoom();

//         expect(sendSpy).toHaveBeenCalledWith('isRoomJoinable', 'test-code', jasmine.any(Function));
//         expect(dialogSpy.open).not.toHaveBeenCalled();
//         expect(component.errorMessage).toBe('Room full');
//         expect(disconnectSpy).toHaveBeenCalled();
//     });

//     it('should navigate back to menu on goBackToMenu', () => {
//         component.goBackToMenu();
//         expect(routerSpy.navigate).toHaveBeenCalledWith(['/']);
//     });
//     it('should clear error message on clearErrorMessage', () => {
//         component.errorMessage = 'error';
//         component.clearErrorMessage();
//         expect(component.errorMessage).toBe('');
//     });
// });
