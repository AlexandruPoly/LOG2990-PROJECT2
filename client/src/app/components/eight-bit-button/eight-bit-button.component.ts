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

    ngOnInit() {
        this.boxShadow = this.calculateShadowColor(this.backgroundColor);
    }

    calculateShadowColor(color: string): string {
        const rgb = this.hexToRgb(color);
        const shadowRgb = `rgba(${Math.max(0, rgb.r - 5)}, ${Math.max(0, rgb.g - 5)}, ${Math.max(0, rgb.b - 5)})`;
        return `inset -4px -4px 0px 0px ${shadowRgb}`;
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
