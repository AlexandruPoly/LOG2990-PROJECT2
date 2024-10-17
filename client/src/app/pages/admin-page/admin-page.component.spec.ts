import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminPageComponent } from '@app/pages/admin-page/admin-page.component';
import { AdminPageService } from '@app/services/admin-page/admin-page.service';
import { ReturnService } from '@app/services/return/return.service';

describe('AdminPageComponent', () => {
    let component: AdminPageComponent;
    let fixture: ComponentFixture<AdminPageComponent>;
    let adminPageService: AdminPageService;
    let returnService: ReturnService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AdminPageComponent],
            providers: [
                provideHttpClient(),
                ReturnService,
            ],
        }).compileComponents();

        adminPageService = TestBed.inject(AdminPageService);
        returnService = TestBed.inject(ReturnService);
        
        spyOn(adminPageService, 'createNewGame').and.callThrough();
        spyOn(returnService, 'goBackToMenu').and.callThrough();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AdminPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call the service\'s game creation method when createNewGame is called', () => {
        component.createNewGame();
        expect(adminPageService.createNewGame).toHaveBeenCalled();
    });

    it('should call the service\'s goBackToMenu method when goBackToMenu is called', () => {
        component.goBackToMenu();
        expect(returnService.goBackToMenu).toHaveBeenCalled();
    });
});
