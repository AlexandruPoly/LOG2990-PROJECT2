import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { EightBitButtonComponent } from '@app/components/eight-bit-button/eight-bit-button.component';
import { ConfirmBoxComponent } from './confirm-box.component';

describe('ConfirmBoxComponent', () => {
    let component: ConfirmBoxComponent;
    let fixture: ComponentFixture<ConfirmBoxComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [EightBitButtonComponent, ConfirmBoxComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ConfirmBoxComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should emit confirm event when onConfirm is called', () => {
        spyOn(component.confirm, 'emit');

        component.onConfirm();

        expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should emit cancel event when onCancel is called', () => {
        spyOn(component.cancel, 'emit');

        component.onCancel();

        expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should display the correct confirmText and cancelText', () => {
        component.confirmText = 'Yes';
        component.cancelText = 'No';
        fixture.detectChanges();

        const confirmButton = fixture.debugElement.query(By.css('.confirm-button')).nativeElement;
        const cancelButton = fixture.debugElement.query(By.css('.cancel-button')).nativeElement;

        expect(confirmButton.textContent).toContain('Yes');
        expect(cancelButton.textContent).toContain('No');
    });

    it('should call onConfirm when confirm button is clicked', () => {
        spyOn(component, 'onConfirm');

        const confirmButton = fixture.debugElement.query(By.css('.confirm-button')).nativeElement;
        confirmButton.click();

        expect(component.onConfirm).toHaveBeenCalled();
    });

    it('should call onCancel when cancel button is clicked', () => {
        spyOn(component, 'onCancel');

        const cancelButton = fixture.debugElement.query(By.css('.cancel-button')).nativeElement;
        cancelButton.click();

        expect(component.onCancel).toHaveBeenCalled();
    });
});
