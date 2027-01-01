/**
 * Tests the user filters: they offer the roles the server knows.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { UserFiltersComponent } from './user-filters.component';
import { overrideRootServices } from '@tetra/testing/override-providers';
import { mockCoreService } from '@tetra/services/core.service.mock';

describe('UserFiltersComponent', () => {
  beforeEach(async () => {
    await overrideRootServices(
      TestBed.configureTestingModule({
        imports: [
          UserFiltersComponent,
          RouterTestingModule,
        ],
      })
    ).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(UserFiltersComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('offers the roles once they have loaded', async () => {
    mockCoreService.get
      .mockResolvedValueOnce({ roles: [{ id: 1, label: 'Editor' }] })
      .mockResolvedValueOnce({ groups: [] })
      .mockResolvedValueOnce({ categories: [] });
    const fixture = TestBed.createComponent(UserFiltersComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('#multi-select-roles-filter').dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.multi-select .option')?.textContent.trim()).toBe('Editor');
  });

  it('closes the list of roles when the focus leaves', async () => {
    mockCoreService.get
      .mockResolvedValueOnce({ roles: [{ id: 1, label: 'Editor' }] })
      .mockResolvedValueOnce({ groups: [] })
      .mockResolvedValueOnce({ categories: [] });
    const fixture = TestBed.createComponent(UserFiltersComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const roles = fixture.nativeElement.querySelector('#multi-select-roles-filter');
    roles.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    roles.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve, 30));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.multi-select .options')).toBeNull();
  });
});
