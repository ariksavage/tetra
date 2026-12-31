/**
 * A date field: month, day and year apart.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ChangeDetectionStrategy, Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
// import { FieldComponent } from '@tetra/components/field/field.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: '.field.date',
  imports: [ CommonModule, FormsModule ],
  templateUrl: './field-date.component.html',
  // The date can arrive later, and is picked up by a timer. Angular 22 does not look for such changes by default.
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './field-date.component.scss'
})
export class FieldDateComponent implements OnInit{
  @Input() label: string = '';
  @Input() model: any = null;
  month: number|null = null;
  date: number|null = null;
  year: number|null = null;
  temp: string = '';
  @Input() placeholder: string = '';
  @Output() modelChange = new EventEmitter<any>();
  error: string = '';

  ngOnInit() {
    if (this.model){
      const d = new Date(this.model);
      this.month = d.getMonth() + 1;
      this.date = d.getDate();
      this.year = d.getFullYear();
      this.daysInMonth();
    } else {
      setTimeout(() => {
        this.ngOnInit()
      }, 100);
    }
  }

  daysInMonth() {
    let d = 31;
    if (this.month) {
      switch(this.month.toString()) {
        case '2': // February
          if (this.year){
            d = this.year % 4 == 0 ? 29 : 28;
          } else {
            d = 28;
          }
          break;
        case '9':  // hath September
        case '4':  // April
        case '6':  // June
        case '11': // and November
          d = 30;
          break;
        default:
          d = 31;
          break;
      }
    }
    if (this.date && this.date > d){
      this.date = d;
    }
    return d;
  }

  update() {
    this.daysInMonth();
    setTimeout(() =>{
      let d = '';
      if (this.year){
        d += this.year.toString();
      }
      d += '-';
      if (this.month){
        d += this.month.toString().padStart(2, '0');
      }
      d += '-';
      if (this.date){
        d += this.date.toString().padStart(2, '0');
      }
      d += 'T00:00:00';
      this.modelChange.emit(new Date(d).toUTCString());
    }, 100);
  }
}
