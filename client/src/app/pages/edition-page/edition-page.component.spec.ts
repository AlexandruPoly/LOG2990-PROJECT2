import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltip } from '@angular/material/tooltip';
import { provideRouter, Router } from '@angular/router';
import { EditionPageComponent } from './edition-page.component';
// import { GameMap } from '@app/interfaces/game-map';
import { mockGameValid } from '@app/mocks/mock-games';
import { GameMapService } from '@app/services/game-map/game-map.service';
import { GameMode } from 'src/const/const-game-map';

describe('EditionPageComponent', () => {
    let component: EditionPageComponent;
    let fixture: ComponentFixture<EditionPageComponent>;
    let httpTestingController: HttpTestingController;
    let gameMapService: GameMapService;

    let mockGameMap = mockGameValid;
    let router: Router;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MatTooltip, EditionPageComponent],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), Router, GameMapService],
        }).compileComponents();
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    beforeEach(() => {
        mockGameMap = mockGameValid;
        window.history.pushState({ gameMap: mockGameMap }, 'Test Title');

        fixture = TestBed.createComponent(EditionPageComponent);
        component = fixture.componentInstance;
        router = TestBed.inject(Router);
        fixture.detectChanges();

        gameMapService = TestBed.inject(GameMapService);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set game and gameBase if gameMap is in history.state', () => {
        expect(component.game).toEqual(mockGameMap);
        expect(component.gameBase).toEqual(mockGameMap);
    });

    it('should set gameBase to default if history.state is null', () => {
        window.history.pushState({}, 'Test Title');
        fixture = TestBed.createComponent(EditionPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gameBase).toEqual(gameMapService.createGameMap(10, GameMode.Classic));
        expect(component.gameBase).toEqual(gameMapService.createGameMap(10, GameMode.Classic));
    });

    it('should open a comfirm box when clicking on the restart button', () => {
        component.showRestartBox = false;
        component.onClickRestart();
        expect(component.showRestartBox).toBeTrue();
    });

    it('should clear error when closing the error box', () => {
        component.errorMessage = 'Error message';
        component.showErrorBox = true;
        component.onClearError();
        expect(component.errorMessage).toBe('');
        expect(component.showErrorBox).toBeFalse();
    });

    it('should close the confirm box on cancel', () => {
        component.showConfirmBox = true;
        component.onCancel();
        expect(component.showConfirmBox).toBeFalse();
    });

    it('should close the restart confirm box et restart to the base game', () => {
        component.showRestartBox = true;
        component.onConfirmRestart();
        expect(component.showRestartBox).toBeFalse();
        expect(component.game).toEqual(component.gameBase);
    });

    it('should navigate to /admin when goBackToAdmin is called', () => {
        let routerSpy = spyOn(router, 'navigate');
        component.goBackToAdmin();
        expect(routerSpy).toHaveBeenCalledWith(['/admin']);
    });


});
