import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AdminPageComponent } from './admin-page.component';
import { of } from 'rxjs';
import { GameDialogComponent } from './game-dialog.component';
import { Router } from '@angular/router';

describe('AdminPageComponent', () => {
    let component: AdminPageComponent;
    let fixture: ComponentFixture<AdminPageComponent>;
    let httpTestingController: HttpTestingController;
    let dialog: MatDialog;
    let router: Router;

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
        const mockGames = [
            { _id: '1', name: 'Game 1', mapSize: '2x2', gameMode: 'multi', isVisible: true },
            { _id: '2', name: 'Game 2', mapSize: '3x3', gameMode: 'single', isVisible: true },
        ];

        // Expect one GET request on component initialization
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toEqual('GET');
        req.flush(mockGames); // Simulate a successful response with mock data

        expect(component.games.length).toBe(2);
        expect(component.games[0].name).toBe('Game 1');
    });

    it('should call createNewGame and open a dialog', () => {
        // Mock the GET request triggered by ngOnInit to avoid unnecessary delays
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush([]); // Provide an empty response for this request

        // Spy on the MatDialog.open method and return a mock object
        const dialogRefMock = {
            afterClosed: () => of({ mapSize: '5x5', gameMode: 'single' }), // Mock the result of afterClosed
        };
        const dialogSpy = spyOn(dialog, 'open').and.returnValue(dialogRefMock as any);

        // Spy on the router's navigate method
        const routerSpy = spyOn(router, 'navigate');

        // Call the createNewGame method in the component
        component.createNewGame();

        // Ensure MatDialog.open was called with the correct component
        expect(dialogSpy).toHaveBeenCalledWith(GameDialogComponent);

        // Ensure Router.navigate was called with the correct arguments
        expect(routerSpy).toHaveBeenCalledWith(['/edit-game'], {
            state: { mapSize: '5x5', gameMode: 'single' },
        });
    });

    it('should delete a game', () => {
        const mockGames = [{ _id: '1', name: 'Game 1' }];

        // Expect the GET request made in ngOnInit and handle it
        const getReq = httpTestingController.expectOne('http://localhost:3000/api/games');
        getReq.flush(mockGames);

        const mockGame = { _id: '1', name: 'Game 1' };
        component.games = [mockGame]; // Add the game to the component's list

        // Call the deleteGame method
        component.deleteGame(mockGame);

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

        const mockGame = { _id: '1', name: 'Game 1', isVisible: true };

        // Call the toggleVisibility method
        component.toggleVisibility(mockGame);

        // Expect a PUT request to update the visibility status
        const req = httpTestingController.expectOne('http://localhost:3000/api/games/1');
        expect(req.request.method).toEqual('PUT');
        expect(mockGame.isVisible).toBe(false); // Visibility should toggle to false

        req.flush({}); // Simulate a successful update response
    });

    it('should handle errors when fetching games', () => {
        // Spy on the console.error method to test error handling
        const consoleSpy = spyOn(console, 'error').and.callThrough();
        // Trigger the ngOnInit method, which will make an HTTP GET request
        component.ngOnInit();

        // Expect a GET request to the server
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');

        // Simulate an error response for the request
        const mockErrorResponse = { status: 0, statusText: 'Unknown Error' };
        const errorEvent = new ErrorEvent('Network error');

        req.error(errorEvent, mockErrorResponse);

        // Ensure no additional HTTP requests are pending after this test
        httpTestingController.verify(); // This ensures only one request is made

        // Check if the error was logged to the console
        expect(consoleSpy).toHaveBeenCalledWith('Error fetching games:', jasmine.anything());

        // Check if the errorMessage was updated correctly
        expect(component.errorMessage).toBe('Failed to load games. Please try again later.');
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
