import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { GameMap } from '@app/interfaces/game-map';
import { of } from 'rxjs';
import { AdminPageComponent } from './admin-page.component';
import { GameDialogComponent } from './game-dialog.component';

describe('AdminPageComponent', () => {
    let component: AdminPageComponent;
    let fixture: ComponentFixture<AdminPageComponent>;
    let httpTestingController: HttpTestingController;
    let dialog: MatDialog;
    let router: Router;
    let mockGame1: GameMap;
    let mockGame2: GameMap;
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                RouterTestingModule,
                MatDialogModule,
                BrowserAnimationsModule, // Added to handle animations required by MatDialog and MatTooltip
                AdminPageComponent,
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        mockGame1 = {
            _id: '1',
            mapSize: 2,
            mapGrid: [[], []],
            mapName: 'Game 1',
            gameMode: 'Classic',
            mapImage: null,
            spawnPointNumber: 2,
            objectNumber: 2,
            isVisible: true,
            mapComment: 'Allo',
            spawnPointCoord: [
                { x: 10, y: 20 },
                { x: 30, y: 40 },
                { x: 50, y: 60 },
            ],
            objectCoord: [
                { x: 10, y: 20 },
                { x: 30, y: 40 },
                { x: 50, y: 60 },
            ],
            lastModified: '',
        };
        mockGame2 = {
            _id: '2',
            mapSize: 2,
            mapGrid: [[], []],
            mapName: 'Game 2',
            gameMode: 'Classic',
            mapImage: null,
            spawnPointNumber: 2,
            objectNumber: 2,
            isVisible: true,
            mapComment: 'Allo',
            spawnPointCoord: [
                { x: 10, y: 20 },
                { x: 30, y: 40 },
                { x: 50, y: 60 },
            ],
            objectCoord: [
                { x: 10, y: 20 },
                { x: 30, y: 40 },
                { x: 50, y: 60 },
            ],
            lastModified: '',
        };
        fixture = TestBed.createComponent(AdminPageComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);
        dialog = TestBed.inject(MatDialog);
        router = TestBed.inject(Router);
        fixture.detectChanges();
    });

    afterEach(() => {
        // Verifies that there are no outstanding HTTP requests at the end of each test
        httpTestingController.verify();
    });

    it('should create the component', () => {
        // Handle the GET request from ngOnInit
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush([]); // Return an empty list of games for this test

        // Now we can assert that the component is created successfully
        expect(component).toBeTruthy();
    });

    it('should fetch games on initialization', () => {
        const mockGames = [mockGame1, mockGame2];

        // Expect one GET request on component initialization
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toEqual('GET');
        req.flush(mockGames); // Simulate a successful response with mock data

        expect(component.games.length).toBe(2);
        expect(component.games[0].mapName).toBe('Game 1');
    });

    it('should call createNewGame and open a dialog', () => {
        // Mock the GET request triggered by ngOnInit to avoid unnecessary delays
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush([]); // Provide an empty response for this request

        // Spy on the MatDialog.open method and return a mock object
        const dialogRefMock = {
            afterClosed: () => of({ mapSize: 5, gameMode: 'single' }), // Mock the result of afterClosed
        };
        const dialogSpy = spyOn(dialog, 'open').and.returnValue(dialogRefMock as unknown);

        // Spy on the router's navigate method
        const routerSpy = spyOn(router, 'navigate');

        // Call the createNewGame method in the component
        component.createNewGame();

        // Ensure MatDialog.open was called with the correct component
        expect(dialogSpy).toHaveBeenCalledWith(GameDialogComponent);

        // Ensure Router.navigate was called with the correct arguments
        expect(routerSpy).toHaveBeenCalledWith(['/edit-game'], {
            state: { mapSize: 5, gameMode: 'single' },
        });
    });

    it('should delete a game', () => {
        const mockGames = [{ _id: '1', name: 'Game 1' }];

        // Expect the GET request made in ngOnInit and handle it
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush(mockGames);

        component.games = [mockGame1]; // Add the game to the component's list

        // Call the deleteGame method
        component.deleteGame(mockGame1);

        // Expect the DELETE request to be sent to the server
        const deleteReq = httpTestingController.expectOne('http://localhost:3000/api/games/1');
        expect(deleteReq.request.method).toEqual('DELETE');
        deleteReq.flush({}); // Simulate a successful delete response

        // Ensure the game is removed from the list
        expect(component.games.length).toBe(0);
    });

    it('should toggle game visibility', () => {
        // Handle the GET request made in ngOnInit
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush([]);

        // Call the toggleVisibility method
        component.toggleVisibility(mockGame1);

        // Expect a PUT request to update the visibility status
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/1');
        expect(req.request.method).toEqual('PUT');
        expect(mockGame1.isVisible).toBe(false); // Visibility should toggle to false

        req.flush({}); // Simulate a successful update response
    });

    it('should clear errorMessage when games are fetched successfully', () => {
        // First, simulate an existing error message
        component.errorMessage = 'Previous error';

        // Handle GET request made in ngOnInit
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush([{ _id: '1', name: 'Game 1' }]); // Simulate success response with mock data

        // Verify that the games are fetched successfully and errorMessage is cleared
        expect(component.games.length).toBe(1);
        expect(component.errorMessage).toBeNull();
    });
});
