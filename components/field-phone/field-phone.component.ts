/**
 * A form field for a phone number, so that phones offer the number keypad.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { Component } from '@angular/core';
import { FieldComponent } from '../field/field.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: '.field.phone',
  standalone: true,
  imports: [ CommonModule, FormsModule ],
  templateUrl: '../field/field.component.html',
  styleUrl: './field-phone.component.scss'
})
export class FieldPhoneComponent extends FieldComponent {
  override type = 'tel';
}
