/**
 * Radio buttons drawn as icons: one named group, for choosing one of a few options.
 *
 * The radios take [name] for Angular's forms and [attr.name] for the browser,
 * which needs it to move between them with the arrow keys.
 *
 * @author   Arik Savage
 * @since    2025-04-04
 * @modified 2027-01-01 by Arik Savage
 */
import { Component, Input } from '@angular/core';
import { FieldComponent } from '../field/field.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
		standalone: true,
    selector: '.field.radios',
    imports: [CommonModule, FormsModule],
    templateUrl: './field-radios.component.html',
    styleUrl: './field-radios.component.scss'
})
export class FieldRadiosComponent extends FieldComponent {
  @Input() options: any = null;
  @Input() labelFunc: any = null;
  @Input() valueFunc: any = null;

  set(item: any) {
    this.model = this.itemValue(item);
    this.update();
  }

  itemLabel(item: any) {
    if (this.labelFunc) {
      return this.labelFunc(item);
    } else {
      return item;
    }
  }

  itemValue(item: any) {
    if (this.valueFunc) {
      return this.valueFunc(item);
    } else {
      return item;
    }
  }
}
