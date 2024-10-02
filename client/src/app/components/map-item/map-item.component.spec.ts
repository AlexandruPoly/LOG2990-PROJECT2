import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Event, NavigationEnd, Router } from '@angular/router';
import { mockGame1 } from '@app/mocks/mock-games';
import { Subject } from 'rxjs';
import { MapItemComponent } from './map-item.component';
import { MapCommunicationService } from '@app/services/map-communication/map-communication.service';

describe('MapItemComponent', () => {
    let component: MapItemComponent;
    let fixture: ComponentFixture<MapItemComponent>;
    let mockRouter: jasmine.SpyObj<Router>;
    let mockMapCommunicationService: jasmine.SpyObj<MapCommunicationService>;
    let eventsSubject: Subject<Event>;

    beforeEach(async () => {
        mockRouter = jasmine.createSpyObj<Router>('Router', ['navigate']);
        mockMapCommunicationService = jasmine.createSpyObj('MapCommunicationService', ['delete', 'toggleVisibility']);

        eventsSubject = new Subject<Event>();

        Object.defineProperty(mockRouter, 'events', {
            get: () => eventsSubject.asObservable(),
        });

        await TestBed.configureTestingModule({
            imports: [MapItemComponent],
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: MapCommunicationService, useValue: mockMapCommunicationService },
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(MapItemComponent);
        component = fixture.componentInstance;
        component.mapitem = mockGame1;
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

    it('should call clickItem() when item is clicked', () => {
        spyOn(component, 'clickItem');

        const itemElement: HTMLElement = fixture.nativeElement.querySelector('.game-item');
        itemElement.click();

        expect(component.clickItem).toHaveBeenCalled();
    });

    it('should call editGame() with correct game when item edit button is clicked and is on admin', () => {
        spyOn(component, 'editGame');

        component.mapitem = mockGame1;

        component.isAdminRoute = true;

        fixture.detectChanges();

        const editButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .edit-map');

        editButton.click();

        expect(component.editGame).toHaveBeenCalledWith(component.mapitem);
    });

    it('should call confirmDeleteGame() with correct game when item delete button is clicked and is on admin', () => {
        spyOn(component, 'confirmDeleteGame');

        component.mapitem = mockGame1;

        component.isAdminRoute = true;

        fixture.detectChanges();

        const deleteButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .delete-map');

        deleteButton.click();

        expect(component.confirmDeleteGame).toHaveBeenCalledWith(component.mapitem);
    });

    it('should call toggleVisibility() with correct game when item toggle visibility button is clicked and is on admin', () => {
        spyOn(component, 'toggleVisibility');

        component.mapitem = mockGame1;

        component.isAdminRoute = true;

        fixture.detectChanges();

        const toggleButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .toggle-visibility-map');

        toggleButton.click();

        expect(component.toggleVisibility).toHaveBeenCalledWith(component.mapitem);
    });

    it("shouldn't display admin buttons when not on the admin route", () => {
        component.mapitem = mockGame1;

        component.isAdminRoute = false;

        fixture.detectChanges();

        const editButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .edit-map');
        const deleteButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .delete-map');
        const toggleVisibilityButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .toggle-visibility-map');

        expect(editButton).toBeNull();
        expect(deleteButton).toBeNull();
        expect(toggleVisibilityButton).toBeNull();
    });

    it('should call editGame() and navigate to /edition with the correct game map', () => {
        const map = mockGame1;

        component.editGame(map);

        expect(mockRouter.navigate).toHaveBeenCalledWith(['/edition'], { state: { map } });
    });

    it('should call confirmDeleteGame() and invoke mapCommunicationService.delete() with the correct game', () => {
        const map = mockGame1;

        component.confirmDeleteGame(map);

        expect(mockMapCommunicationService.delete).toHaveBeenCalledWith(map);
    });

    it('should call toggleVisibility() and invoke mapCommunicationService.toggleVisibility() with the correct game', () => {
        const map = mockGame1;

        component.toggleVisibility(map);

        expect(mockMapCommunicationService.toggleVisibility).toHaveBeenCalledWith(map);
    });
});
