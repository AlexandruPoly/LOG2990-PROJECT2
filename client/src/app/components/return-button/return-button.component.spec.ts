import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReturnButtonComponent } from './return-button.component';

describe('ReturnButtonComponent', () => {
    let component: ReturnButtonComponent;
    let fixture: ComponentFixture<ReturnButtonComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ReturnButtonComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ReturnButtonComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should emit return event when onReturn is called', () => {
        spyOn(component.return, 'emit');

        component.onReturn();

        expect(component.return.emit).toHaveBeenCalled();
    });
});
