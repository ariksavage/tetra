import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CookieConsentComponent } from './cookie-consent.component';
import { ConsentService } from '@tetra/services/consent.service';
import { CookiesService } from '@tetra/services/cookies.service';
import { provideCookiePolicy } from '@tetra/classes/cookie-policy';

describe('CookieConsentComponent', () => {
  let fixture: ComponentFixture<CookieConsentComponent>;
  let consent: ConsentService;
  let cookies: CookiesService;

  const clearCookies = () => {
    document.cookie.split(';').forEach((cookie) => {
      const name = cookie.split('=')[0].trim();
      if (name) {
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      }
    });
  };

  const create = async (categories = [
    { id: 'preferences', label: 'Preferences', description: 'Remember things.' },
  ]) => {
    await TestBed.configureTestingModule({
      imports: [CookieConsentComponent],
      providers: [
        provideRouter([]),
        provideCookiePolicy({
          categories,
          cookies: [
            { name: 'last_recipe', category: 'preferences', purpose: 'The last recipe.', duration: '1 year' },
            { name: 'viewed_', prefix: true, category: 'preferences', purpose: 'Recipes viewed.', duration: '1 year' },
            { name: 'site_tour_', prefix: true, category: 'necessary', purpose: 'Seen tours.', duration: '1 year' },
          ],
        }),
      ],
    }).compileComponents();
    consent = TestBed.inject(ConsentService);
    cookies = TestBed.inject(CookiesService);
    fixture = TestBed.createComponent(CookieConsentComponent);
    fixture.detectChanges();
  };

  const banner = () => fixture.nativeElement.querySelector('.consent-banner');

  beforeEach(() => {
    clearCookies();
  });

  it('asks a new visitor and sets no optional cookies', async () => {
    await create();
    expect(banner()).toBeTruthy();
    expect(banner().textContent).toContain('Choose which, and see every cookie');
    expect(consent.allowed()).toBe(false);
    expect(consent.setOptional('last_recipe', 'soup')).toBe(false);
    expect(cookies.read('last_recipe')).toBe('');
  });

  it('allows optional cookies after "Allow all"', async () => {
    await create();
    fixture.nativeElement.querySelector('.consent-accept').click();
    fixture.detectChanges();
    expect(banner()).toBeFalsy();
    expect(consent.status()).toBe('accepted');
    expect(consent.setOptional('last_recipe', 'soup')).toBe(true);
    expect(cookies.read('last_recipe')).toBe('soup');
  });

  it('removes optional cookies after "Necessary only"', async () => {
    document.cookie = 'last_recipe=soup;path=/';
    await create();
    document.cookie = 'last_recipe=soup;path=/';
    fixture.nativeElement.querySelector('.consent-decline').click();
    fixture.detectChanges();
    expect(banner()).toBeFalsy();
    expect(consent.status()).toBe('declined');
    expect(cookies.read('last_recipe')).toBe('');
    expect(consent.setOptional('last_recipe', 'soup')).toBe(false);
  });

  it('treats no answer the same as declining', async () => {
    document.cookie = 'last_recipe=soup;path=/';
    await create();
    expect(consent.status()).toBeNull();
    expect(banner()).toBeTruthy();
    expect(cookies.read('last_recipe')).toBe('');
  });

  it('always allows necessary cookies', async () => {
    await create();
    expect(consent.cookieAllowed('site_tour_recipes')).toBe(true);
    expect(consent.allowed('necessary')).toBe(true);
  });

  it('reads the older accepted / declined values', async () => {
    document.cookie = 'cookie_consent=accepted;path=/';
    document.cookie = 'last_recipe=soup;path=/';
    await create();
    expect(banner()).toBeFalsy();
    expect(consent.allowed('preferences')).toBe(true);
    expect(cookies.read('last_recipe')).toBe('soup');
  });

  it('asks again about a category added since the visitor answered', async () => {
    document.cookie = 'cookie_consent=' + encodeURIComponent('preferences=1') + ';path=/';
    await create([
      { id: 'preferences', label: 'Preferences', description: 'Remember things.' },
      { id: 'analytics', label: 'Analytics', description: 'Count visits.' },
    ]);
    expect(consent.pending()).toBe(true);
    expect(banner()).toBeTruthy();
    expect(consent.allowed('preferences')).toBe(true);
    expect(consent.allowed('analytics')).toBe(false);
    consent.save({ preferences: true, analytics: false });
    expect(consent.status()).toBe('custom');
  });

  it('does not ask again once a choice is stored, until reviewed', async () => {
    document.cookie = 'cookie_consent=declined;path=/';
    await create();
    expect(banner()).toBeFalsy();
    consent.review();
    fixture.detectChanges();
    expect(banner()).toBeTruthy();
  });

  it('never shows when nothing is optional, and does not count that as consent', async () => {
    await create([]);
    expect(banner()).toBeFalsy();
    expect(consent.allowed()).toBe(false);
    expect(consent.setOptional('not_in_the_policy', 'x')).toBe(false);
  });

  it('still asks when an app only lists optionalCookies, without a cookie policy', async () => {
    document.cookie = 'older_optional=soup;path=/';
    await create([]);
    consent.optionalCookies = ['older_optional'];
    fixture.detectChanges();
    expect(banner()).toBeTruthy();
    expect(cookies.read('older_optional')).toBe('');
    expect(consent.setOptional('older_optional', 'soup')).toBe(false);

    fixture.nativeElement.querySelector('.consent-accept').click();
    fixture.detectChanges();
    expect(banner()).toBeFalsy();
    expect(consent.setOptional('older_optional', 'soup')).toBe(true);
  });

  it('removes every cookie of an optional family when declined, and keeps the necessary ones', async () => {
    await create();
    document.cookie = 'viewed_soup=1;path=/';
    document.cookie = 'viewed_stew=1;path=/';
    document.cookie = 'site_tour_recipes=seen;path=/';
    document.cookie = 'someone_elses=1;path=/';
    consent.decline();
    expect(cookies.read('viewed_soup')).toBe('');
    expect(cookies.read('viewed_stew')).toBe('');
    expect(cookies.read('site_tour_recipes')).toBe('seen');
    expect(cookies.read('someone_elses')).toBe('1');
  });
});
