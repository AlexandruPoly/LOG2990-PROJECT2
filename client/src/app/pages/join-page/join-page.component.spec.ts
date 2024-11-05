import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JoinPageComponent } from './join-page.component';
import { JoinPageService } from '@app/services/join-page/join-page.service';
import { ReturnService } from '@app/services/return/return.service';
import { CommonModule } from '@angular/common';
import { CharacterCreationDialogComponent } from '@app/components/character-creation-dialog/character-creation-dialog.component';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ErrorBoxComponent } from '@app/components/error-box/error-box.component';
import { ReturnButtonComponent } from '@app/components/return-button/return-button.component';
import { StarsBackgroundComponent } from '@app/components/stars-background/stars-background.component';

describe('JoinPageComponent', () => {
    let component: JoinPageComponent;
    let fixture: ComponentFixture<JoinPageComponent>;
    let joinPageService: jasmine.SpyObj<JoinPageService>;
    let returnService: jasmine.SpyObj<ReturnService>;

    beforeEach(async () => {
        const joinPageServiceSpy = jasmine.createSpyObj('JoinPageService', ['createCharacter', 'joinRoom']);
        const returnServiceSpy = jasmine.createSpyObj('ReturnService', ['goBackToMenu']);

        await TestBed.configureTestingModule({
            imports: [
                CommonModule,
                JoinPageComponent,
                StarsBackgroundComponent,
                EightBitButtonComponent,
                ReturnButtonComponent,
                ErrorBoxComponent,
                CharacterCreationDialogComponent,
            ],
            providers: [
                { provide: JoinPageService, useValue: joinPageServiceSpy },
                { provide: ReturnService, useValue: returnServiceSpy },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(JoinPageComponent);
        component = fixture.componentInstance;
        joinPageService = TestBed.inject(JoinPageService) as jasmine.SpyObj<JoinPageService>;
        returnService = TestBed.inject(ReturnService) as jasmine.SpyObj<ReturnService>;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call createCharacter on joinPageService when createCharacter is called', () => {
        component.createCharacter();
        expect(joinPageService.createCharacter).toHaveBeenCalled();
    });

    it('should call joinRoom on joinPageService when onEnter is called with Enter key', () => {
        spyOn(component, 'joinRoom');
        const event = new KeyboardEvent('keydown', { key: 'Enter' });
        component.onEnter(event, 'test-access-code');
        expect(component.joinRoom).toHaveBeenCalledWith('test-access-code');
    });

    it('should not call joinRoom on joinPageService when onEnter is called with non-Enter key', () => {
        spyOn(component, 'joinRoom');
        const event = new KeyboardEvent('keydown', { key: 'Escape' });
        component.onEnter(event, 'test-access-code');
        expect(component.joinRoom).not.toHaveBeenCalled();
    });

    it('should call createCharacter on joinPageService if joinRoom resolves to true', async () => {
        joinPageService.joinRoom.and.returnValue(Promise.resolve(true));
        await component.joinRoom('test-access-code');
        expect(joinPageService.createCharacter).toHaveBeenCalled();
    });

    it('should not call createCharacter on joinPageService if joinRoom resolves to false', async () => {
        joinPageService.joinRoom.and.returnValue(Promise.resolve(false));
        await component.joinRoom('test-access-code');
        expect(joinPageService.createCharacter).not.toHaveBeenCalled();
    });

    it('should call goBackToMenu on returnService when goBackToMenu is called', () => {
        component.goBackToMenu();
        expect(returnService.goBackToMenu).toHaveBeenCalled();
    });
});
