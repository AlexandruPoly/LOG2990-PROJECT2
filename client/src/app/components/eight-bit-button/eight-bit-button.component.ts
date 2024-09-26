import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-eight-bit-button',
    templateUrl: 'eight-bit-button.component.html',
    styleUrls: ['eight-bit-button.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class EightBitButtonComponent {
    @Input() label: string = 'Button';
    @Input() backgroundColor: string = 'Color';
    @Input() height: string = 'auto';
    @Input() width: string = 'auto';
    @Input() fontColor: string = 'white';
    @Input() fontSize: string = '15px';

    boxShadow: string;
    boxShadowColor: string;
    backgroundHoverColor: string;
    dynamicBackgroundColor: string;

    ngOnInit() {
        this.dynamicBackgroundColor = this.backgroundColor;
        this.boxShadowColor = this.calculateColorIntensity(this.backgroundColor, -100);
        this.boxShadow = `inset -4px -4px 0px 0px ${this.boxShadowColor}`;
        this.backgroundHoverColor = this.calculateColorIntensity(this.backgroundColor, -50);
    }

    calculateColorIntensity(color: string, intensity: number): string {
        const rgb = this.hexToRgb(color);
        console.log(rgb);
        const shadowRgb = `rgba(${Math.max(0, rgb.r + intensity)}, ${Math.max(0, rgb.g + intensity)}, ${Math.max(0, rgb.b + intensity)})`;
        return `${shadowRgb}`;
    }

    changeStyleEnter(): void {
        this.dynamicBackgroundColor = this.backgroundHoverColor;
        this.boxShadow = `inset 4px 4px 0px 0px ${this.boxShadowColor}`;
    }

    changeStyleLeave(): void {
        this.dynamicBackgroundColor = this.backgroundColor;
        this.boxShadow = `inset -4px -4px 0px 0px ${this.boxShadowColor}`;
    }

    hexToRgb(hex: string): { r: number; g: number; b: number } {
        let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? {
                  r: parseInt(result[1], 16),
                  g: parseInt(result[2], 16),
                  b: parseInt(result[3], 16),
              }
            : { r: 0, g: 0, b: 0 };
    }
}
