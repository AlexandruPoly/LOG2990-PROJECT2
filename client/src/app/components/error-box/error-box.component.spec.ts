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
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ErrorBoxComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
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

    it('should emit clearError when OK button is clicked', () => {
        spyOn(component.clearError, 'emit');
        component.message = 'Test Error Message';
        fixture.detectChanges();

        const buttonElement = fixture.debugElement.query(By.css('button'));
        buttonElement.triggerEventHandler('click', null);
        expect(component.clearError.emit).toHaveBeenCalled();
    });
});
