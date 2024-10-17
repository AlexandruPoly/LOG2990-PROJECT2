import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorBoxComponent } from './error-box.component';
import { CommonModule } from '@angular/common';
import { ErrorService } from '@app/services/error/error.service';

describe('ErrorBoxComponent', () => {
    let component: ErrorBoxComponent;
    let fixture: ComponentFixture<ErrorBoxComponent>;
    let errorService: ErrorService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CommonModule, ErrorBoxComponent],
            providers: [ErrorService],
        }).compileComponents();

        fixture = TestBed.createComponent(ErrorBoxComponent);
        component = fixture.componentInstance;

        errorService = TestBed.inject(ErrorService);

        fixture.detectChanges();   
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call the service to show an error when showError is called', () => {
        spyOn(errorService, 'showError').and.callThrough();

        component.showError('test error message');
        expect(errorService.showError).toHaveBeenCalledWith('test error message');
    });

    it('should call the service to clear the error when onClearError is called', () => {
        spyOn(errorService, 'onClearError').and.callThrough();

        component.onClearError();
        expect(errorService.onClearError).toHaveBeenCalled();
    });
});
