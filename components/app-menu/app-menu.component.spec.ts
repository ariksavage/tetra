/**
 * Tests the app menu: it loads its items and shows them.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppMenuComponent } from './app-menu.component';
import { overrideRootServices, rootServiceProviders } from '@tetra/testing/override-providers';
import { mockCoreService } from '@tetra/services/core.service.mock';

describe('AppMenuComponent', () => {
  beforeEach(async () => {
    await overrideRootServices(
      TestBed.configureTestingModule({
        imports: [
          AppMenuComponent,
          RouterTestingModule,
        ],
        providers: [...rootServiceProviders],
      })
    ).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AppMenuComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows its items once the menu has loaded', async () => {
    mockCoreService.get.mockResolvedValueOnce({ menu: { children: [{ path: '/admin/people', title: 'People' }] } });
    const fixture = TestBed.createComponent(AppMenuComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.item-title')?.textContent).toBe('People');
  });
});
