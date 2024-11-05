import { TestBed } from '@angular/core/testing';
import { NavigationStart, Router } from '@angular/router';
import { MOCK_CHARACTER_1 } from '@app/mocks/mock-character';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';
import { ReturnService } from '@app/services/return/return.service';
import { Subject } from 'rxjs';
import { LoadingPageComponent } from './loading-page.component';

describe('LoadingPageComponent', () => {
    let component: LoadingPageComponent;
    let loadingPageServiceSpy: jasmine.SpyObj<LoadingPageService>;
    let routerSpy: jasmine.SpyObj<Router>;
    let routerEventsSubject: Subject<NavigationStart>;
    let returnServiceSpy: jasmine.SpyObj<ReturnService>;

    beforeEach(() => {
        loadingPageServiceSpy = jasmine.createSpyObj('LoadingPageService', ['connect', 'disconnect', 'goBackToJoin'], {
            maxPlayers: 4,
            characterList: [],
            character: MOCK_CHARACTER_1,
        });
        routerEventsSubject = new Subject<NavigationStart>();
        routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
            events: routerEventsSubject.asObservable(),
        });
        returnServiceSpy = jasmine.createSpyObj('ReturnService', ['goBackToJoin']);

        TestBed.configureTestingModule({
            providers: [
                { provide: LoadingPageService, useValue: loadingPageServiceSpy },
                { provide: Router, useValue: routerSpy },
            ],
        });

        component = new LoadingPageComponent(loadingPageServiceSpy, routerSpy, returnServiceSpy);
    });

    it('should return the loadingPageService instance', () => {
        expect(component.loadingPageService).toBe(loadingPageServiceSpy);
    });

    it('should call disconnect on beforeunload event', () => {
        const beforeUnloadEvent = new Event('beforeunload');
        spyOn(window, 'addEventListener').and.callFake((event: string, listener: EventListenerOrEventListenerObject) => {
            if (event === 'beforeunload') {
                (listener as EventListener)(beforeUnloadEvent);
            }
        });

        component = new LoadingPageComponent(loadingPageServiceSpy, routerSpy, returnServiceSpy);
        expect(loadingPageServiceSpy.disconnect).toHaveBeenCalled();
    });

    it('should call disconnect when navigating away from /game', () => {
        const navigationStartEvent = new NavigationStart(1, '/other-page');
        routerEventsSubject.next(navigationStartEvent);

        expect(loadingPageServiceSpy.disconnect).toHaveBeenCalled();
    });

    it('should not call disconnect when navigating to /game', () => {
        const navigationStartEvent = new NavigationStart(1, '/game');
        routerEventsSubject.next(navigationStartEvent);

        expect(loadingPageServiceSpy.disconnect).not.toHaveBeenCalled();
    });

    it('should be created', () => {
        expect(component).toBeTruthy();
    });

    it('should call connect on ngOnInit', () => {
        component.ngOnInit();
        expect(loadingPageServiceSpy.connect).toHaveBeenCalled();
    });

    it('should go back to join page on goBackToJoin', () => {
        component.goBackToJoin();
        expect(returnServiceSpy.goBackToJoin).toHaveBeenCalled();
        expect(loadingPageServiceSpy.disconnect).toHaveBeenCalled();
    });

    it('isFull should return true if the room is full', () => {
        for (let i = 0; i < loadingPageServiceSpy.maxPlayers; i++) {
            loadingPageServiceSpy.characterList.push(MOCK_CHARACTER_1);
        }

        expect(component.isFull()).toBe(true);
    });

    it('isFull should return false if the room is not full', () => {
        while (loadingPageServiceSpy.characterList.length >= loadingPageServiceSpy.maxPlayers) {
            loadingPageServiceSpy.characterList.pop();
        }
        expect(component.isFull()).toBe(false);
    });

    it('should return the userName', () => {
        expect(component.userName).toBe(MOCK_CHARACTER_1.name);
    });
});
