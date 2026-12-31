/**
 * Tests the breadcrumbs: they follow the page the app is on.
 *
 * @author   Arik Savage
 * @since    2026-11-10
 * @modified 2026-12-30 by Arik Savage
 */
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BreadcrumbsComponent } from './breadcrumbs.component';
import { overrideRootServices } from '@tetra/testing/override-providers';
import { mockAppService } from '@tetra/services/app.service.mock';
import { Subject } from 'rxjs';

describe('BreadcrumbsComponent', () => {
  beforeEach(async () => {
    await overrideRootServices(
      TestBed.configureTestingModule({
        imports: [
          BreadcrumbsComponent,
          RouterTestingModule,
        ],
      })
    ).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BreadcrumbsComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows breadcrumbs that arrive after it is on the page', () => {
    const breadcrumbs = new Subject<any[]>();
    mockAppService.getBreadcrumbs.mockReturnValueOnce(breadcrumbs);
    const fixture = TestBed.createComponent(BreadcrumbsComponent);
    fixture.detectChanges();
    breadcrumbs.next([{ path: '/admin', title: 'Admin' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.breadcrumb')?.textContent.trim()).toBe('Admin');
  });
});
