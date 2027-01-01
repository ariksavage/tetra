/**
 * A checkbox drawn as a switch. The real checkbox lies unseen over the drawing,
 * so the mouse, the keyboard and screen readers all use the same control.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-31 by Arik Savage
 */
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FieldComponent } from '../field/field.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
	standalone: true,
  selector: '.field.checkbox',
  imports: [ CommonModule, FormsModule ],
  templateUrl: './field-checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './field-checkbox.component.scss'
})

export class FieldCheckboxComponent extends FieldComponent {
  @Input() valueTrue: string = 'true';
  @Input() valueFalse: string = 'false';
  @Input() description: string = '';
  override type = 'checkbox';

  override onInit() {
    this.model = !!this.model;
    this.beforeModelChange();
  }
}
