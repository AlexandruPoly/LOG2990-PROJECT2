import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { MOCK_CHARACTER_1, MOCK_CHARACTER_2 } from '@app/mocks/mock-character';
import { GamePageService } from '@app/services/game-page/game-page.service';
import { GameDataService } from '@app/services/in-game/game-data.service';
import { InGameService } from '@app/services/in-game/in-game.service';
import { CombatViewComponent } from './combat-view.component';

describe('CombatViewComponent', () => {
    let component: CombatViewComponent;
    let fixture: ComponentFixture<CombatViewComponent>;
    let gameDataServiceMock: Partial<GameDataService>;
    let gamePageServiceMock: Partial<GamePageService>;
    let inGameServiceMock: Partial<InGameService>;
    beforeEach(async () => {
        gameDataServiceMock = {
            playerCharacter: MOCK_CHARACTER_1,
            opponentCharacter: MOCK_CHARACTER_2,
            myTurn: true,
            attackerDice: 3,
            defenderDice: 4,
            inCombat: true,
        };

        gamePageServiceMock = {
            statToArray: jasmine.createSpy('statToArray').and.returnValue([]),
        };

        inGameServiceMock = {
            attack: jasmine.createSpy('attack'),
            flee: jasmine.createSpy('flee'),
        };

        await TestBed.configureTestingModule({
            imports: [EightBitButtonComponent],
            providers: [
                { provide: GameDataService, useValue: gameDataServiceMock },
                { provide: GamePageService, useValue: gamePageServiceMock },
                { provide: InGameService, useValue: inGameServiceMock },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CombatViewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should create the combat view component', () => {
        expect(component).toBeTruthy();
    });

    // it('should return player character from game data service', () => {
    //     expect(component.playerCharacter).toEqual(gameDataServiceMock.playerCharacter);
    // });

    // it('should return opponent character from game data service', () => {
    //     expect(component.opponentCharacter).toEqual(gameDataServiceMock.opponentCharacter);
    // });

    it('should return myTurn status from game data service', () => {
        expect(component.myTurn).toBeTrue();
    });

    it('should return attacker dice value from game data service', () => {
        const attackerDice = 3;
        expect(component.attackerDice).toBe(attackerDice);
    });

    it('should return defender dice value from game data service', () => {
        const defenderDice = 4;
        expect(component.defenderDice).toBe(defenderDice);
    });

    it('should return inCombat status from game data service', () => {
        expect(component.inCombat).toBeTrue();
    });

    it('should call inGameService.attack when attack is called', () => {
        component.attack();
        expect(inGameServiceMock.attack).toHaveBeenCalled();
    });

    it('should call inGameService.flee when flee is called', () => {
        component.flee();
        expect(inGameServiceMock.flee).toHaveBeenCalled();
    });

    it('should return correct dice image for given dice value', () => {
        const expectedImages = [
            'assets/dice/DICE_ONE.png',
            'assets/dice/DICE_TWO.png',
            'assets/dice/DICE_THREE.png',
            'assets/dice/DICE_FOUR.png',
            'assets/dice/DICE_FIVE.png',
            'assets/dice/DICE_SIX.png',
            'assets/dice/DICE_ZERO.png',
        ];

        expectedImages.forEach((expectedImage, index) => {
            const diceValue = index + 1;
            const actualImage = component.diceImage(diceValue);
            expect(actualImage).toBe(expectedImage);
        });
    });

    it('should use gamePageService.statToArray to convert stat to array', () => {
        const stat = 5;
        component.statToArray(stat);
        expect(gamePageServiceMock.statToArray).toHaveBeenCalledWith(stat);
    });
});
