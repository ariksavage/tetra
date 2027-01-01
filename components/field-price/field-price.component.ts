/**
 * A form field for a price, rounded to two decimals when it changes.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { Component, Input } from '@angular/core';
import { FieldComponent } from '../field/field.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
    standalone: true,
    selector: '.field.price',
    imports: [CommonModule, FormsModule],
    templateUrl: './field-price.component.html',
    styleUrl: './field-price.component.scss'
})
export class FieldPriceComponent extends FieldComponent {
  override type = 'number';
  @Input() min: number|null = null;
  @Input() max: number|null = null;
  @Input() step: number|null = 0.05;

  /** Rounds the price once it is final. An empty price is no price, not "NaN". */
  override onChangeEvent(e: any) {
    const price = parseFloat(this.model);
    this.model = Number.isNaN(price) ? null : price.toFixed(2);
    super.onChangeEvent(e);
  }
}
