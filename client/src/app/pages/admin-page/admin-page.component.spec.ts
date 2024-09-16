// import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
// import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
// import { Router, provideRouter } from '@angular/router';
// import { GameDialogComponent } from '@app/components/game-dialog/game-dialog.component';
// import { GameMap } from '@app/interfaces/game-map';
// import { of } from 'rxjs';
// import { AdminPageComponent } from './admin-page.component';

// TODO A REFAIRE

// describe('AdminPageComponent', () => {
//     let component: AdminPageComponent;
//     let fixture: ComponentFixture<AdminPageComponent>;
//     let httpTestingController: HttpTestingController;
//     let dialog: MatDialog;
//     let router: Router;
//     let mockGame1: GameMap;
//     let mockGame2: GameMap;

//     interface DialogResult {
//         mapSize: number;
//         gameMode: string;
//     }

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [MatDialogModule, BrowserAnimationsModule, AdminPageComponent],
//             providers: [provideHttpClientTesting(), provideRouter([])],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         mockGame1 = {
//             _id: '1',
//             mapSize: 2,
//             mapGrid: [[], []],
//             mapName: 'Game 1',
//             gameMode: 'Classic',
//             mapImage: null,
//             spawnPointNumber: 2,
//             objectNumber: 2,
//             isVisible: true,
//             mapComment: 'Allo',
//             spawnPointCoord: [
//                 { x: 10, y: 20 },
//                 { x: 30, y: 40 },
//                 { x: 50, y: 60 },
//             ],
//             objectCoord: [
//                 { x: 10, y: 20 },
//                 { x: 30, y: 40 },
//                 { x: 50, y: 60 },
//             ],
//             lastModified: '',
//         };
//         mockGame2 = {
//             _id: '2',
//             mapSize: 2,
//             mapGrid: [[], []],
//             mapName: 'Game 2',
//             gameMode: 'Classic',
//             mapImage: null,
//             spawnPointNumber: 2,
//             objectNumber: 2,
//             isVisible: true,
//             mapComment: 'Allo',
//             spawnPointCoord: [
//                 { x: 10, y: 20 },
//                 { x: 30, y: 40 },
//                 { x: 50, y: 60 },
//             ],
//             objectCoord: [
//                 { x: 10, y: 20 },
//                 { x: 30, y: 40 },
//                 { x: 50, y: 60 },
//             ],
//             lastModified: '',
//         };
//         fixture = TestBed.createComponent(AdminPageComponent);
//         component = fixture.componentInstance;
//         httpTestingController = TestBed.inject(HttpTestingController);
//         dialog = TestBed.inject(MatDialog);
//         router = TestBed.inject(Router);
//         fixture.detectChanges();
//     });

//     afterEach(() => {
//         httpTestingController.verify();
//     });

//     it('should create the component', () => {
//         const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
//         getReq.flush([]);
//         expect(component).toBeTruthy();
//     });

//     it('should fetch games on initialization', () => {
//         const mockGames = [mockGame1, mockGame2];

//         const req = httpTestingController.expectOne('http://localhost:3000/api/games');
//         expect(req.request.method).toEqual('GET');
//         req.flush(mockGames);

//         expect(component.games.length).toBe(2);
//         expect(component.games[0].mapName).toBe('Game 1');
//     });

//     it('should call createNewGame and open a dialog', () => {
//         const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
//         getReq.flush([]);

//         const dialogRefMock = {
//             afterClosed: () => of({ mapSize: 5, gameMode: 'single' } as DialogResult),
//         } as MatDialogRef<GameDialogComponent, DialogResult>;

//         const dialogSpy = spyOn(dialog, 'open').and.returnValue(dialogRefMock);

//         const routerSpy = spyOn(router, 'navigate');

//         component.createNewGame();

//         expect(dialogSpy).toHaveBeenCalledWith(GameDialogComponent);
//         expect(routerSpy).toHaveBeenCalledWith(['/edit-game'], {
//             state: { mapSize: 5, gameMode: 'single' },
//         });
//     });

//     it('should delete a game', () => {
//         const mockGames = [{ _id: '1', name: 'Game 1' }];

//         const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
//         getReq.flush(mockGames);

//         component.games = [mockGame1];

//         component.deleteGame(mockGame1);

//         const deleteReq = httpTestingController.expectOne('http://localhost:3000/api/games/1');
//         expect(deleteReq.request.method).toEqual('DELETE');
//         deleteReq.flush({});

//         expect(component.games.length).toBe(0);
//     });

//     it('should toggle game visibility', () => {
//         const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
//         getReq.flush([]);

//         component.toggleVisibility(mockGame1);

//         const req = httpTestingController.expectOne('http://localhost:3000/api/games/1');
//         expect(req.request.method).toEqual('PUT');
//         expect(mockGame1.isVisible).toBe(false);

//         req.flush({});
//     });

//     it('should clear errorMessage when games are fetched successfully', () => {
//         component.errorMessage = 'Previous error';

//         const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
//         getReq.flush([{ _id: '1', name: 'Game 1' }]);

//         expect(component.games.length).toBe(1);
//         expect(component.errorMessage).toBeNull();
//     });
// });
