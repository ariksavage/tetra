/**
 * Tests the secondary navigation: it follows the page the app is on.
 *
 * @author   Arik Savage
 * @since    2025-01-06
 * @modified 2026-12-30 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, Subject } from 'rxjs';
import { SecondaryNavComponent } from './secondary-nav.component';
import { AppService } from '@tetra/services/app.service';
import { mockAppService } from '@tetra/services/app.service.mock';

describe('SecondaryNavComponent', () => {
  let component: SecondaryNavComponent;
  let fixture: ComponentFixture<SecondaryNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: {}, queryParams: {} },
            params: of({}),
            queryParams: of({})
          }
        },
        { provide: AppService, useValue: mockAppService }
      ],
      imports: [SecondaryNavComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SecondaryNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows items that arrive after it is on the page', () => {
    const items = new Subject<any[]>();
    mockAppService.getSecondaryNav.mockReturnValueOnce(items);
    const late = TestBed.createComponent(SecondaryNavComponent);
    late.detectChanges();
    items.next([{ path: '/admin/people', title: 'People' }]);
    late.detectChanges();
    expect(late.nativeElement.querySelector('.nav-item')?.textContent.trim()).toBe('People');
  });
});
