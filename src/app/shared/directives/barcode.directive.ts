import { Directive, ElementRef, Input, OnChanges, SimpleChanges } from '@angular/core';
import JsBarcode from 'jsbarcode';

@Directive({
  selector: '[appBarcode]',
  standalone: true
})
export class BarcodeDirective implements OnChanges {
  @Input('appBarcode') barcodeValue!: string;
  @Input() barcodeOptions: any = {};

  constructor(private el: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['barcodeValue'] && this.barcodeValue) {
      this.generateBarcode();
    }
  }

  private generateBarcode(): void {
    try {
      JsBarcode(this.el.nativeElement, this.barcodeValue, {
        format: 'CODE128',
        displayValue: true,
        background: '#ffffff',
        lineColor: '#000000',
        margin: 5,
        height: 40,
        fontSize: 12,
        ...this.barcodeOptions
      });
    } catch (e) {
      console.error('Lỗi tạo mã vạch:', e);
    }
  }
}
