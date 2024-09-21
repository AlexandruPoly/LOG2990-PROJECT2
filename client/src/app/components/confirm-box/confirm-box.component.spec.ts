import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmBoxComponent } from './confirm-box.component';
import { By } from '@angular/platform-browser';

describe('ConfirmBoxComponent', () => {
    let component: ConfirmBoxComponent;
    let fixture: ComponentFixture<ConfirmBoxComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ConfirmBoxComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ConfirmBoxComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should display the confirm and cancel text', () => {
        component.confirmText = 'Yes';
        component.cancelText = 'No';
        fixture.detectChanges();

        const buttons = fixture.debugElement.queryAll(By.css('button'));
        const confirmButton = buttons[0].nativeElement;
        const cancelButton = buttons[1].nativeElement;

        expect(confirmButton.textContent.trim()).toBe('Yes');
        expect(cancelButton.textContent.trim()).toBe('No');
    });

    it('should emit confirm event when the confirm button is clicked', () => {
        spyOn(component.confirm, 'emit');

        const buttons = fixture.debugElement.queryAll(By.css('button'));
        const confirmButton = buttons[0].nativeElement;
        confirmButton.click();

        expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should emit cancel event when the cancel button is clicked', () => {
        spyOn(component.cancel, 'emit');

        const buttons = fixture.debugElement.queryAll(By.css('button'));
        const cancelButton = buttons[1].nativeElement;
        cancelButton.click();

        expect(component.cancel.emit).toHaveBeenCalled();
    });

    it('should emit confirm event when onConfirm is called directly', () => {
        spyOn(component.confirm, 'emit');

        component.onConfirm();
        expect(component.confirm.emit).toHaveBeenCalled();
    });

    it('should emit cancel event when onCancel is called directly', () => {
        spyOn(component.cancel, 'emit');

        component.onCancel();
        expect(component.cancel.emit).toHaveBeenCalled();
    });
});
