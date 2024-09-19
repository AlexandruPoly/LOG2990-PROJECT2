// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { By } from '@angular/platform-browser';
// import { ConfirmBoxComponent } from './confirm-box.component';
// import { DebugElement } from '@angular/core';

// describe('ConfirmBoxComponent', () => {
//     let component: ConfirmBoxComponent;
//     let fixture: ComponentFixture<ConfirmBoxComponent>;
//     let confirmButton: DebugElement;
//     let cancelButton: DebugElement;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             declarations: [ConfirmBoxComponent],
//         }).compileComponents();
//     });

//     beforeEach(() => {
//         fixture = TestBed.createComponent(ConfirmBoxComponent);
//         component = fixture.componentInstance;
//         confirmButton = fixture.debugElement.query(By.css('.confirm-button'));
//         cancelButton = fixture.debugElement.query(By.css('.cancel-button'));
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should display the correct confirm button text', () => {
//         component.confirmText = 'Yes';
//         fixture.detectChanges();
//         const confirmButtonElement: HTMLElement = confirmButton.nativeElement;
//         expect(confirmButtonElement.textContent).toContain('Yes');
//     });

//     it('should display the correct cancel button text', () => {
//         component.cancelText = 'No';
//         fixture.detectChanges();
//         const cancelButtonElement: HTMLElement = cancelButton.nativeElement;
//         expect(cancelButtonElement.textContent).toContain('No');
//     });

//     it('should emit confirm event when confirm button is clicked', () => {
//         spyOn(component.confirm, 'emit');
//         confirmButton.triggerEventHandler('click', null);
//         expect(component.confirm.emit).toHaveBeenCalled();
//     });

//     it('should emit cancel event when cancel button is clicked', () => {
//         spyOn(component.cancel, 'emit');
//         cancelButton.triggerEventHandler('click', null);
//         expect(component.cancel.emit).toHaveBeenCalled();
//     });
// });
