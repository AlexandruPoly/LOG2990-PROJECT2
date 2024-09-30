import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EightBitButtonComponent } from './eight-bit-button.component';

describe('EightBitButtonComponent', () => {
    let component: EightBitButtonComponent;
    let fixture: ComponentFixture<EightBitButtonComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CommonModule, EightBitButtonComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(EightBitButtonComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have default input values', () => {
        expect(component.label).toEqual('Button');
        expect(component.backgroundColor).toEqual('Color');
        expect(component.height).toEqual('auto');
        expect(component.width).toEqual('auto');
        expect(component.fontColor).toEqual('white');
        expect(component.fontSize).toEqual('15px');
    });

    it('should initialize dynamic styles on ngOnInit', () => {
        component.backgroundColor = '#ff0000';
        component.ngOnInit();
        expect(component.dynamicBackgroundColor).toEqual('#ff0000');
        expect(component.boxShadowColor).toBeDefined();
        expect(component.boxShadow).toContain('inset -4px -4px 0px 0px');
        expect(component.backgroundHoverColor).toBeDefined();
    });

    it('should calculate RGB values correctly from hex', () => {
        const result = component.hexToRgb('#ff0000');
        expect(result).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('should return { r: 0, g: 0, b: 0 } for invalid hex', () => {
        const result = component.hexToRgb('invalid hex');
        expect(result).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should change styles on mouse enter', () => {
        component.backgroundColor = '#00ff00';
        component.ngOnInit();
        component.changeStyleEnter();
        expect(component.dynamicBackgroundColor).toEqual(component.backgroundHoverColor);
        expect(component.boxShadow).toContain('inset 4px 4px 0px 0px');
    });

    it('should revert styles on mouse leave', () => {
        component.backgroundColor = '#0000ff';
        component.ngOnInit();
        component.changeStyleEnter();
        component.changeStyleLeave();

        expect(component.dynamicBackgroundColor).toEqual(component.backgroundColor);
        expect(component.boxShadow).toContain('inset -4px -4px 0px 0px');
    });

    it('should calculate color intensity correctly', () => {
        const INTENITY_VALUE = 50;
        const intensity = component.calculateColorIntensity('#0000ff', INTENITY_VALUE);
        expect(intensity).toContain('rgba(');
    });
});
