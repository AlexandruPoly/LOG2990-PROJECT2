// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { MatDialog, MatDialogModule } from '@angular/material/dialog';
// import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
// import { AdminPageComponent } from './admin-page.component';
// // import { Router } from '@angular/router';
// import { provideRouter } from '@angular/router';
// import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
// // import { of } from 'rxjs';
// import { GameMap } from '@app/interfaces/game-map';

// describe('AdminPageComponent', () => {
//     let component: AdminPageComponent;
//     let fixture: ComponentFixture<AdminPageComponent>;
//     let httpTestingController: HttpTestingController;
//     // let dialog: MatDialog;
//     // let router: Router;
//     let mockGame1: GameMap;
//     let mockGame2: GameMap;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [HttpClientTestingModule, MatDialogModule, BrowserAnimationsModule],
//             providers: [provideRouter([]), MatDialog],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(AdminPageComponent);
//         component = fixture.componentInstance;
//         httpTestingController = TestBed.inject(HttpTestingController);
//         // dialog = TestBed.inject(MatDialog);
//         // router = TestBed.inject(Router);
//         fixture.detectChanges();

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

//     // it('should call createNewGame and open a dialog', () => {
//     //     const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
//     //     getReq.flush([]);

//     //     const dialogRefMock = {
//     //         afterClosed: () => of({ mapSize: 5, gameMode: 'single' }),
//     //     };
//     //     const dialogSpy = spyOn(dialog, 'open').and.returnValue(dialogRefMock as any);

//     //     const routerSpy = spyOn(router, 'navigate');

//     //     component.createNewGame();

//     //     expect(dialogSpy).toHaveBeenCalledWith(jasmine.any(Function));

//     //     expect(routerSpy).toHaveBeenCalledWith(['/edit-game'], {
//     //         state: { mapSize: 5, gameMode: 'single' },
//     //     });
//     // });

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
// });
