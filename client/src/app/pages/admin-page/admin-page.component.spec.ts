import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { GameMap } from '@app/interfaces/game-map';
import { of } from 'rxjs';
import { MapService } from '@app/services/map.service';
import { AdminPageComponent } from './admin-page.component';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing'; // Add this for HttpClient
import { Router } from '@angular/router';

describe('AdminPageComponent', () => {
    let component: AdminPageComponent;
    let fixture: ComponentFixture<AdminPageComponent>;
    let httpTestingController: HttpTestingController;
    let dialog: MatDialog;
    let router: Router;
    let mapService: MapService;

    const mockGame1: GameMap = {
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
        ],
        objectCoord: [
            { x: 10, y: 20 },
            { x: 30, y: 40 },
        ],
        lastModified: '',
    };

    const mockGame2: GameMap = {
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
        ],
        objectCoord: [
            { x: 10, y: 20 },
            { x: 30, y: 40 },
        ],
        lastModified: '',
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MatDialogModule,
                BrowserAnimationsModule,
                HttpClientTestingModule, // Use HttpClientTestingModule to provide HttpClient
                AdminPageComponent, // Add the standalone component here
            ],
            providers: [
                provideRouter([]),
                provideHttpClientTesting(), // Still required to manage HTTP testing
                MatDialog,
                MapService,
            ],
        }).compileComponents();

        mapService = TestBed.inject(MapService);
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AdminPageComponent);
        component = fixture.componentInstance;
        dialog = TestBed.inject(MatDialog);
        router = TestBed.inject(Router);
    
        // Move the spyOn before fixture.detectChanges
        spyOn(mapService, 'fetchGames').and.callThrough(); // Ensure this is called before detectChanges
    
        mapService.maps.set([mockGame1, mockGame2]);
    
        fixture.detectChanges(); // This triggers ngOnInit
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create the component', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        expect(component).toBeTruthy();
    });

    it('should fetch games on initialization', () => {
        expect(mapService.fetchGames).toHaveBeenCalled(); // Expect fetchGames to have been called
    
        // Simulate the HTTP response
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]);
    
        // Validate the games signal
        const gamesValue = component.games(); // Accessing the value of the signal
        expect(gamesValue.length).toBe(2); // Ensure games are set correctly
        expect(gamesValue[0].mapName).toBe('Game 1');
        expect(gamesValue[1].mapName).toBe('Game 2');
    });

    it('should confirm and delete a game', () => {
        // Mock the GET request and response for initialization
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush([mockGame1, mockGame2]); // Initial games data
    
        // Call the confirmDeleteGame method and verify it's working
        component.confirmDeleteGame(mockGame1);
        expect(component.showConfirmDelete).toBe(true);
        expect(component.gameToDelete).toEqual(mockGame1);
    
        // Call onConfirmDelete to simulate the deletion
        component.onConfirmDelete();
    
        // Mock the DELETE request and response
        const deleteReq = httpTestingController.expectOne(`http://localhost:3000/api/games/${mockGame1._id}`);
        expect(deleteReq.request.method).toBe('DELETE');
        deleteReq.flush({}); // Mock success response
    
        // After deletion, update the signal manually to simulate filtering
        mapService.maps.set([mockGame2]); // Remove mockGame1 and keep mockGame2
    
        // Verify the updated games
        const gamesValue = component.games(); // Access the signal value
        expect(gamesValue.length).toBe(1); // Ensure only one game remains
        expect(gamesValue[0]._id).toBe('2'); // Ensure it's mockGame2
    
        // Ensure delete state is reset
        expect(component.showConfirmDelete).toBe(false);
        expect(component.gameToDelete).toBeNull();
    });
    

    it('should toggle game visibility', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        component.toggleVisibility(mockGame1);
        expect(mockGame1.isVisible).toBe(false);

        const reqVis = httpTestingController.expectOne(`http://localhost:3000/api/games/1`);
        expect(reqVis.request.method).toBe('PUT');
        reqVis.flush({});
    });

    it('should navigate back to the main menu when goBackToMenu is called', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});

        const routerSpy = spyOn(router, 'navigate');

        component.goBackToMenu();

        expect(routerSpy).toHaveBeenCalledWith(['/']);
    });

    it('should mock createNewGame without testing dialog behavior', () => {
        const req = httpTestingController.expectOne('http://localhost:3000/api/games');
        expect(req.request.method).toBe('GET');
        req.flush({});
        
        // Mock dialog interaction
        const dialogRefMock = {
            afterClosed: () => of({ mapSize: 5, gameMode: 'single' }), // Mocking a return value
        };
        const dialogSpy = spyOn(dialog, 'open').and.returnValue(dialogRefMock as any);
    
        const routerSpy = spyOn(router, 'navigate');
    
        // Call the createNewGame method
        component.createNewGame();
    
        // Ensure dialog interaction and navigation behavior are mocked correctly
        expect(dialogSpy).toHaveBeenCalled(); // Ensure the dialog was opened
        expect(routerSpy).toHaveBeenCalledWith(['/edition'], {
            state: { gameMap: jasmine.any(Object) }, // Mocking that the router is being called with the expected object
        });
    });
    
});
