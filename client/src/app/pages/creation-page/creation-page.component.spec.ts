import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreationPageComponent } from '@app/pages/creation-page/creation-page.component';
import { CreationPageService } from '@app/services/creation-page/creation-page.service';
import { ReturnService } from '@app/services/return/return.service';

describe('CreationPageComponent', () => {
    let component: CreationPageComponent;
    let fixture: ComponentFixture<CreationPageComponent>;
    let creationPageService: CreationPageService;
    let returnService: ReturnService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                CreationPageComponent],
            providers: [
                provideHttpClient(),
                ReturnService,
            ],
        }).compileComponents();

        creationPageService = TestBed.inject(CreationPageService);
        returnService = TestBed.inject(ReturnService);
        
        spyOn(creationPageService, 'createCharacter').and.callThrough();
        spyOn(returnService, 'goBackToMenu').and.callThrough();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CreationPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call the service\'s character creation method when createCharacter is called', () => {
        component.createCharacter();
        expect(creationPageService.createCharacter).toHaveBeenCalled();
    });

    it('should call the service\'s goBackToMenu method when goBackToMenu is called', () => {
        component.goBackToMenu();
        expect(returnService.goBackToMenu).toHaveBeenCalled();
    });
});
