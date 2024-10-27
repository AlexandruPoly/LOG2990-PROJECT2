import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Event, NavigationEnd, Router } from '@angular/router';
import { MapItemComponent } from '@app/components/map-item/map-item.component';
import { MOCK_GAME_1 } from '@app/mocks/mock-games';
import { ErrorService } from '@app/services/error/error.service';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';
import { Subject } from 'rxjs';

describe('MapItemComponent', () => {
    let component: MapItemComponent;
    let fixture: ComponentFixture<MapItemComponent>;
    let mockRouter: jasmine.SpyObj<Router>;
    let eventsSubject: Subject<Event>;
    let mapCommunicationService: MapCommunicationService;

    beforeEach(async () => {
        const errorServiceMock = jasmine.createSpyObj('ErrorService', ['showError']);
        mockRouter = jasmine.createSpyObj<Router>('Router', ['navigate']);

        eventsSubject = new Subject<Event>();

        Object.defineProperty(mockRouter, 'events', {
            get: () => eventsSubject.asObservable(),
        });

        await TestBed.configureTestingModule({
            imports: [MapItemComponent],
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: ErrorService, useValue: errorServiceMock },
                provideHttpClient(),
                provideHttpClientTesting(),
                MapCommunicationService,
            ],
        }).compileComponents();
        mapCommunicationService = TestBed.inject(MapCommunicationService);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MapItemComponent);
        component = fixture.componentInstance;
        component.mapItem = MOCK_GAME_1;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize `isAdminRoute` to true when on /admin route', () => {
        eventsSubject.next(new NavigationEnd(1, '/admin', '/admin'));
        expect(component.isAdminRoute).toBeTrue();
    });

    it('should update `isAdminRoute` on route change', () => {
        eventsSubject.next(new NavigationEnd(1, '/not-admin', '/not-admin'));
        expect(component.isAdminRoute).toBeFalse();
    });

    it('should call clickItem() when item is clicked and not on admin and visible', () => {
        component.isAdminRoute = false;
        component.mapItem.isVisible = true;

        spyOn(component, 'clickItem');

        fixture.detectChanges();
        const itemElement: HTMLElement = fixture.nativeElement.querySelector('.game-item');
        // fixture.detectChanges();
        itemElement.click();

        expect(component.clickItem).toHaveBeenCalled();
    });

    it('should call editGame() with correct game when item edit button is clicked and is on admin', () => {
        spyOn(component, 'editGame');

        component.mapItem = MOCK_GAME_1;

        component.isAdminRoute = true;

        fixture.detectChanges();

        const editButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .edit-map');

        editButton.click();

        expect(component.editGame).toHaveBeenCalledWith(component.mapItem);
    });

    it('should call confirmDeleteGame() with correct game when item delete button is clicked and is on admin', () => {
        spyOn(component, 'onConfirmDelete');

        component.mapItem = MOCK_GAME_1;

        component.isAdminRoute = true;

        fixture.detectChanges();

        const deleteButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .delete-map');

        deleteButton.click();
        mapCommunicationService.confirmationSource.next('1');

        expect(component.onConfirmDelete).toHaveBeenCalledWith(component.mapItem);
    });

    it('should set showConfirmDelete to false when onCancelDelete is called', () => {
        component.showConfirmDelete = true; // simulate the state before canceling

        component.onCancelDelete();

        expect(component.showConfirmDelete).toBeFalse();
    });

    it('should call toggleVisibility() with correct game when item toggle visibility button is clicked and is on admin', () => {
        spyOn(component, 'toggleVisibility');

        component.mapItem = MOCK_GAME_1;

        component.isAdminRoute = true;

        fixture.detectChanges();

        const toggleButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .toggle-visibility-map');

        toggleButton.click();

        expect(component.toggleVisibility).toHaveBeenCalledWith(component.mapItem);
    });

    it("shouldn't display admin buttons when not on the admin route", () => {
        component.mapItem = MOCK_GAME_1;

        component.isAdminRoute = false;

        fixture.detectChanges();

        const editButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .edit-map');
        const deleteButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .delete-map');
        const toggleVisibilityButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .toggle-visibility-map');

        expect(editButton).toBeNull();
        expect(deleteButton).toBeNull();
        expect(toggleVisibilityButton).toBeNull();
    });

    it('should handle case when game ID is undefined in editGame method', async () => {
        // Set the mapitem with no _id (i.e., undefined)
        component.mapItem = { ...MOCK_GAME_1, _id: undefined };
        component.isAdminRoute = true;

        // Spy on the mapCommunicationService's fetchFullGame to ensure it's not called
        spyOn(mapCommunicationService, 'fetchFullGame');

        // Call the editGame method
        await component.editGame(component.mapItem);

        // Check that the fetchFullGame was never called
        expect(mapCommunicationService.fetchFullGame).not.toHaveBeenCalled();
    });

    it('should navigate to /edition with the correct gameMap state in editGame method', async () => {
        const mockFullGame = { ...MOCK_GAME_1, someAdditionalData: 'test' }; // Mock the full game response

        // Spy on the mapCommunicationService's fetchFullGame and return the mockFullGame
        spyOn(mapCommunicationService, 'fetchFullGame').and.returnValue(Promise.resolve(mockFullGame));

        // Call the editGame method with a valid game that has an _id
        await component.editGame(MOCK_GAME_1);

        // Assert that fetchFullGame was called with the correct game ID
        expect(mapCommunicationService.fetchFullGame).toHaveBeenCalledWith('1');

        // Assert that the router.navigate method was called with the correct route and state
        expect(mockRouter.navigate).toHaveBeenCalledWith(['/edition'], { state: { gameMap: mockFullGame } });
    });
    it('should call setSelectedMap with the correct map item when clickItem is called', () => {
        // Spy on the setSelectedMap method of mapCommunicationService
        spyOn(mapCommunicationService, 'setSelectedMap');

        // Call the clickItem method
        component.clickItem();

        // Assert that setSelectedMap was called with the correct map item
        expect(mapCommunicationService.setSelectedMap).toHaveBeenCalledWith(component.mapItem);
    });

    it('should return true from isSelectedMap when the selected game is the same as the map item', () => {
        spyOn(mapCommunicationService, 'selectedGame').and.returnValue(component.mapItem);
        expect(component.isSelectedMap()).toBeTrue();
    });

    it('should call mapCommunicationService.delete() with the provided map in confirmDeleteGame()', () => {
        spyOn(mapCommunicationService, 'delete').and.returnValue(Promise.resolve());
        component.onConfirmDelete(MOCK_GAME_1);
        expect(mapCommunicationService.delete).toHaveBeenCalledWith(MOCK_GAME_1);
    });

    it('should call mapCommunicationService.toggleVisibility() with the provided map in toggleVisibility()', () => {
        spyOn(mapCommunicationService, 'toggleVisibility').and.returnValue(undefined);
        component.toggleVisibility(MOCK_GAME_1);
        expect(mapCommunicationService.toggleVisibility).toHaveBeenCalledWith(MOCK_GAME_1);
    });
});
