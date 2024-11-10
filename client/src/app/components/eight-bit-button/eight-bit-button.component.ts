import { CommonModule } from '@angular/common';
import { Component, HostBinding, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeStyle } from '@angular/platform-browser';
import { HOVER_BACKGROUND_VALUE, SHADOW_VALUE } from 'src/const/const-colors-buttons';

@Component({
    selector: 'app-eight-bit-button',
    templateUrl: 'eight-bit-button.component.html',
    styleUrls: ['eight-bit-button.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class EightBitButtonComponent implements OnInit {
    @Input() label: string = 'Button';
    @Input() backgroundColor: string = '#000000';
    @Input() fontColor: string = 'white';
    @Input() isActive: boolean = true;
    @Input() width: string;
    @Input() height: string;
    @Input() fontSize: string;

    boxShadow: string;
    boxShadowColor: string;
    backgroundHoverColor: string;
    dynamicBackgroundColor: string;

    constructor(private sanitizer: DomSanitizer) {}

    @HostBinding('style')
    get style(): SafeStyle {
        return this.sanitizer.bypassSecurityTrustStyle(`
      --background-color: ${this.dynamicBackgroundColor};
      --font-color: ${this.fontColor};
      --box-shadow: ${this.boxShadow};
      --width: ${this.width};
      --height: ${this.height};
      --font-size: ${this.fontSize};
    `);
    }
    ngOnInit() {
        this.dynamicBackgroundColor = this.backgroundColor;
        this.boxShadowColor = this.calculateColorIntensity(this.backgroundColor, SHADOW_VALUE);
        this.boxShadow = `inset -4px -4px 0px 0px ${this.boxShadowColor}`;
        this.backgroundHoverColor = this.calculateColorIntensity(this.backgroundColor, HOVER_BACKGROUND_VALUE);
    }

    calculateColorIntensity(color: string, intensity: number): string {
        const rgb = this.hexToRgb(color);
        const shadowRgb = `rgba(${Math.max(0, rgb.r + intensity)}, ${Math.max(0, rgb.g + intensity)}, ${Math.max(0, rgb.b + intensity)})`;
        return `${shadowRgb}`;
    }

    changeStyleEnter(): void {
        if (this.isActive) {
            this.dynamicBackgroundColor = this.backgroundHoverColor;
            this.boxShadow = `inset 4px 4px 0px 0px ${this.boxShadowColor}`;
        }
    }

    changeStyleLeave(): void {
        if (this.isActive) {
            this.dynamicBackgroundColor = this.backgroundColor;
            this.boxShadow = `inset -4px -4px 0px 0px ${this.boxShadowColor}`;
        }
    }

    hexToRgb(hex: string): { r: number; g: number; b: number } {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? {
                  r: parseInt(result[1], 16),
                  g: parseInt(result[2], 16),
                  b: parseInt(result[3], 16),
              }
            : { r: 0, g: 0, b: 0 };
    }
}
