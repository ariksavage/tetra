/**
 * Tests for the cookies page: making a choice for each optional category, and saving.
 *
 * @author   Arik Savage
 * @since    2027-01-01
 * @modified 2027-01-01 by Arik Savage
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppLayoutComponent } from '@components/app-layout/app-layout.component';
import { COOKIE_POLICY } from '@tetra/classes/cookie-policy';
import { ConsentService } from '@tetra/services/consent.service';
import { CookiesService } from '@tetra/services/cookies.service';
import { overrideRootServices, rootServiceProviders } from '@tetra/testing/override-providers';
import { CookiesPageComponent } from './cookies.page';

const policy = {
  categories: [
    { id: 'necessary', label: 'Necessary', description: 'Always on.', required: true },
    { id: 'preferences', label: 'Preferences', description: 'Remembers settings.' },
    { id: 'analytics', label: 'Analytics', description: 'Counts visits.' },
  ],
  cookies: [],
};

describe('CookiesPageComponent', () => {
  let fixture: ComponentFixture<CookiesPageComponent>;
  let element: HTMLElement;
  let consent: ConsentService;

  const checkbox = (name: string) => element.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
  const click = (target: HTMLElement) => {
    target.click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    const jar: { [name: string]: string } = {};
    const cookies = {
      names: () => Object.keys(jar),
      read: (name: string) => decodeURIComponent(jar[name] || ''),
      set: (name: string, value: string) => { jar[name] = value; },
      delete: (name: string) => { delete jar[name]; },
    };
    await overrideRootServices(
      TestBed.configureTestingModule({
        imports: [CookiesPageComponent, RouterTestingModule],
        providers: [...rootServiceProviders],
      })
    )
      .overrideProvider(CookiesService, { useValue: cookies })
      .overrideProvider(COOKIE_POLICY, { useValue: policy })
      // The app's own header and menus are not what is tested here
      .overrideComponent(CookiesPageComponent, { remove: { imports: [AppLayoutComponent] } })
      .compileComponents();
    consent = TestBed.inject(ConsentService);
    fixture = TestBed.createComponent(CookiesPageComponent);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('offers a choice for each optional category only', () => {
    expect(checkbox('preferences').disabled).toBe(false);
    expect(checkbox('analytics').disabled).toBe(false);
    expect(checkbox('necessary')).toBeNull();
    expect(element.querySelectorAll('input[disabled]').length).toBe(1);
  });

  it('keeps a choice to itself until it is saved', () => {
    click(checkbox('preferences'));
    expect(consent.pending()).toBe(true);
    expect(element.querySelector('.cookies-status')).toBeNull();
  });

  it('saves the choices, without leaving the page', () => {
    click(checkbox('preferences'));
    const submit = new Event('submit', { cancelable: true, bubbles: true });
    element.querySelector('form')!.dispatchEvent(submit);
    fixture.detectChanges();
    expect(submit.defaultPrevented).toBe(true);
    expect(consent.choices()).toEqual({ preferences: true, analytics: false });
    expect(element.querySelector('.cookies-status')!.textContent).toContain('saved');
  });

  it('can take a choice back', () => {
    click(checkbox('preferences'));
    click(checkbox('preferences'));
    click(element.querySelector<HTMLElement>('.save')!);
    expect(consent.choices()).toEqual({ preferences: false, analytics: false });
  });
});
