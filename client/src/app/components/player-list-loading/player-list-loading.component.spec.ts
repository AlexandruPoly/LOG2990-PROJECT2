import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { PlayerListLoadingComponent } from '@app/components/player-list-loading/player-list-loading.component';
import { MOCK_ADMIN, MOCK_CHARACTER_4 } from '@app/mocks/mock-character';
import { LoadingPageService } from '@app/services/loading-page/loading-page.service';

describe('PlayerListLoadingComponent', () => {
    let component: PlayerListLoadingComponent;
    let fixture: ComponentFixture<PlayerListLoadingComponent>;
    let loadingPageServiceSpy: jasmine.SpyObj<LoadingPageService>;

    beforeEach(async () => {
        const mockLoadingPageService: Partial<LoadingPageService> = {
            selectedPlayer: null,
        };
        await TestBed.configureTestingModule({
            imports: [CommonModule, EightBitButtonComponent, PlayerListLoadingComponent],
            providers: [{ provide: LoadingPageService, useValue: mockLoadingPageService }],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PlayerListLoadingComponent);
        component = fixture.componentInstance;
        loadingPageServiceSpy = TestBed.inject(LoadingPageService) as jasmine.SpyObj<LoadingPageService>;
        // mockLoadingPageService = TestBed.inject(LoadingPageService);
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should select a player if they are not admin and not already selected', () => {
        component.select(MOCK_CHARACTER_4);

        expect(loadingPageServiceSpy.selectedPlayer).toEqual(MOCK_CHARACTER_4);
    });

    it('should deselect a player if they are already selected', () => {
        component.select(MOCK_CHARACTER_4);
        component.select(MOCK_CHARACTER_4);
    //     mockLoadingPageService.selectedPlayer = null;
    //     MOCK_CHARACTER_1.isAdmin = false;

    //     component.select(MOCK_CHARACTER_1);

    //     expect(mockLoadingPageService.selectedPlayer as Character | null).toEqual(MOCK_CHARACTER_1);
    // });

    // it('should deselect a player if they are already selected', () => {
    //     component.select(MOCK_CHARACTER_1);
    //     component.select(MOCK_CHARACTER_1);

        expect(loadingPageServiceSpy.selectedPlayer).toBeNull();
    });

    it('should not select an admin character', () => {
        component.select(MOCK_ADMIN);

        expect(loadingPageServiceSpy.selectedPlayer).toBeNull();
    });
});
