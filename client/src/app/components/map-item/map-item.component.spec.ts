// import { HttpClientModule } from '@angular/common/http';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { Event, NavigationEnd, Router } from '@angular/router';
// import { mockGame1 } from '@app/mocks/mock-games';
// import { Subject } from 'rxjs';
// import { MapItemComponent } from './map-item.component';

// describe('MapItemComponent', () => {
//     let component: MapItemComponent;
//     let fixture: ComponentFixture<MapItemComponent>;
//     let mockRouter: jasmine.SpyObj<Router>;
//     let eventsSubject: Subject<Event>;

//     beforeEach(async () => {
//         // Create a spy object for Router
//         mockRouter = jasmine.createSpyObj<Router>('Router', ['navigateByUrl']);

//         // Create a Subject to mock the events
//         eventsSubject = new Subject<Event>();

//         // Mock the events observable using the Subject
//         Object.defineProperty(mockRouter, 'events', {
//             get: () => eventsSubject.asObservable(),
//         });

//         await TestBed.configureTestingModule({
//             imports: [MapItemComponent, HttpClientModule],
//             providers: [{ provide: Router, useValue: mockRouter }],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(MapItemComponent);
//         component = fixture.componentInstance;
//         component.mapitem = mockGame1;
//         fixture.detectChanges();
//     });

//     it('should create the component', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should initialize `isAdminRoute` to true when on /admin route', () => {
//         eventsSubject.next(new NavigationEnd(1, '/admin', '/admin'));
//         expect(component.isAdminRoute).toBeTrue();
//     });

//     it('should update `isAdminRoute` on route change', () => {
//         eventsSubject.next(new NavigationEnd(1, '/not-admin', '/not-admin'));
//         expect(component.isAdminRoute).toBeFalse();
//     });

//     it('should call clickItem() when item is clicked', () => {
//         spyOn(component, 'clickItem');

//         const itemElement: HTMLElement = fixture.nativeElement.querySelector('.game-item');
//         itemElement.click();

//         expect(component.clickItem).toHaveBeenCalled();
//     });

//     it('should call editGame() with correct game when item edit button is clicked and is on admin', () => {
//         spyOn(component, 'editGame');

//         component.mapitem = mockGame1;

//         component.isAdminRoute = true;

//         fixture.detectChanges();

//         const editButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .edit-map');

//         editButton.click();

//         expect(component.editGame).toHaveBeenCalledWith(component.mapitem);
//     });

//     it('should call confirmDeleteGame() with correct game when item delete button is clicked and is on admin', () => {
//         spyOn(component, 'confirmDeleteGame');

//         component.mapitem = mockGame1;

//         component.isAdminRoute = true;

//         fixture.detectChanges();

//         const deleteButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .delete-map');

//         deleteButton.click();

//         expect(component.confirmDeleteGame).toHaveBeenCalledWith(component.mapitem);
//     });

//     it('should call toggleVisibility() with correct game when item toggle visibility button is clicked and is on admin', () => {
//         spyOn(component, 'toggleVisibility');

//         component.mapitem = mockGame1;

//         component.isAdminRoute = true;

//         fixture.detectChanges();

//         const toggleButton: HTMLElement = fixture.nativeElement.querySelector('.game-actions .toggle-visibility-map');

//         toggleButton.click();

//         expect(component.toggleVisibility).toHaveBeenCalledWith(component.mapitem);
//     });

//     it("shouldn't display admin buttons when not on the admin route", () => {
//         component.mapitem = mockGame1;

//         component.isAdminRoute = false;

//         fixture.detectChanges();

//         const editButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .edit-map');
//         const deleteButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .delete-map');
//         const toggleVisibilityButton: HTMLElement | null = fixture.nativeElement.querySelector('.game-actions .toggle-visibility-map');

//         // Assert that the buttons are not rendered
//         expect(editButton).toBeNull();
//         expect(deleteButton).toBeNull();
//         expect(toggleVisibilityButton).toBeNull();
//     });
// });
