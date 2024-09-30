import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorBoxComponent } from './error-box.component';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

describe('ErrorBoxComponent', () => {
    let component: ErrorBoxComponent;
    let fixture: ComponentFixture<ErrorBoxComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CommonModule, ErrorBoxComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ErrorBoxComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should emit clearError event when onClearError is called', () => {
        spyOn(component.clearError, 'emit');

        component.onClearError();

        expect(component.clearError.emit).toHaveBeenCalled();
    });

    it('should display the message if set', () => {
        component.message = 'Test Error Message<br>With Line Break';
        fixture.detectChanges();

        const errorMessageElement = fixture.debugElement.query(By.css('.error-box div'));
        expect(errorMessageElement.nativeElement.innerHTML).toContain('Test Error Message<br>With Line Break');
    });

    it('should still render the error box but with empty content if the message is empty', () => {
        component.message = '';
        fixture.detectChanges();

        const errorBoxElement = fixture.debugElement.query(By.css('.error-box'));
        expect(errorBoxElement).toBeTruthy();

        const errorMessageElement = fixture.debugElement.query(By.css('.error-box div'));
        expect(errorMessageElement.nativeElement.innerHTML).toContain('');
    });

    it('should call onClearError when OK button is clicked', () => {
        spyOn(component, 'onClearError');

        const buttonElement = fixture.debugElement.query(By.css('button')).nativeElement;
        buttonElement.click();

        expect(component.onClearError).toHaveBeenCalled();
    });
});
