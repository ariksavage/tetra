import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { TourService, TourState } from './tour.service';
import { ConsentService } from './consent.service';
import { PreferencesService } from './preferences.service';
import { UserService } from './user.service';
import { provideTours, TourStep } from '@tetra/classes/tour';

describe('TourService', () => {
  let tours: TourService;
  let state: TourState | null;
  let consentOpen: BehaviorSubject<boolean>;
  let prefs: { [key: string]: any };
  let user: { id?: number };

  const preferences = {
    get: (key: string, fallback: any = null) => key in prefs ? prefs[key] : fallback,
    set: jest.fn((key: string, value: any) => { prefs[key] = value; return Promise.resolve(true); }),
    keys: () => Object.keys(prefs),
    ready: () => Promise.resolve(),
  };

  const clearCookies = () => {
    document.cookie.split(';').forEach((cookie) => {
      const name = cookie.split('=')[0].trim();
      if (name) {
        document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      }
    });
  };

  /** Let offer() get through its waits */
  const flush = async () => {
    for (let i = 0; i < 5; i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }
  };

  const steps: Array<TourStep> = [
    { target: '#one', title: 'One', text: ['First'] },
    { target: '#missing', title: 'Missing', text: ['Dropped'] },
    { target: '#two', title: 'Two', text: ['Second'], when: () => true },
    { target: '#two', title: 'Not wanted', text: ['Dropped'], when: () => false },
    { target: '#missing', title: 'Optional', text: ['Centred'], optional: true },
  ];

  const titles = () => state ? state.steps.map(step => step.title) : [];

  beforeAll(() => {
    // jsdom lays nothing out: count any element in the page as shown.
    jest.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
      return (this.isConnected ? [{}] : []) as unknown as DOMRectList;
    });
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() =>
      ({ top: 0, left: 0, right: 10, bottom: 10, width: 10, height: 10, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect
    );
  });

  beforeEach(() => {
    clearCookies();
    window.history.replaceState({}, '', '/');
    document.body.innerHTML = '<div id="one"></div><div id="two"></div>';
    prefs = {};
    user = {};
    consentOpen = new BehaviorSubject<boolean>(false);
    preferences.set.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideTours({ cookiePrefix: 'site_tour_', preferencePrefix: 'tour_', welcome: { title: 'Welcome', text: ['Hi'] } }),
        { provide: PreferencesService, useValue: preferences },
        { provide: UserService, useValue: { get _user() { return user; } } },
        { provide: ConsentService, useValue: { isOpen: () => consentOpen.asObservable() } },
      ],
    });
    tours = TestBed.inject(TourService);
    state = null;
    tours.current().subscribe(s => state = s);
  });

  it('shows an unseen tour, with the welcome card first, and drops steps that are missing or not wanted', async () => {
    tours.offer('recipes', steps);
    await flush();
    expect(titles()).toEqual(['Welcome', 'One', 'Two', 'Optional']);
    expect(state!.index).toBe(0);
  });

  it('remembers an anonymous visitor with a cookie as soon as the tour starts', async () => {
    tours.offer('recipes', steps);
    await flush();
    expect(document.cookie).toContain('site_tour_recipes=seen');
    expect(preferences.set).not.toHaveBeenCalled();
  });

  it('remembers a logged in user on their account instead', async () => {
    user = { id: 4 };
    tours.offer('recipes', steps);
    await flush();
    expect(preferences.set).toHaveBeenCalledWith('tour_recipes', true);
    expect(document.cookie).not.toContain('site_tour_recipes');
  });

  it('does not show a tour that has been seen, by cookie or on the account', async () => {
    document.cookie = 'site_tour_recipes=seen;path=/';
    tours.offer('recipes', steps);
    prefs['tour_plan'] = true;
    tours.offer('plan', steps);
    await flush();
    expect(state).toBeNull();
  });

  it('shows it anyway with ?tour=1', async () => {
    document.cookie = 'site_tour_recipes=seen;path=/';
    window.history.replaceState({}, '', '/?tour=1');
    tours.offer('recipes', steps);
    await flush();
    expect(titles()[0]).toBe('One');
  });

  it('only adds the welcome card to the first tour seen', async () => {
    document.cookie = 'site_tour_list=seen;path=/';
    tours.offer('recipes', steps);
    await flush();
    expect(titles()[0]).toBe('One');
  });

  it('waits for the cookie banner to be answered', async () => {
    consentOpen.next(true);
    tours.offer('recipes', steps);
    await flush();
    expect(state).toBeNull();
    consentOpen.next(false);
    await flush();
    expect(state).not.toBeNull();
  });

  it('steps forward and back, gets each step ready first, and closes after the last', async () => {
    const before = jest.fn();
    tours.start('x', [
      { title: 'A', text: [] },
      { target: '#two', title: 'B', text: [], before },
    ]);
    await flush();
    tours.next();
    await flush();
    expect(before).toHaveBeenCalled();
    expect(state!.index).toBe(1);
    expect(state!.target).toBe(document.getElementById('two'));
    tours.back();
    await flush();
    expect(state!.index).toBe(0);
    tours.next();
    await flush();
    tours.next();
    expect(state).toBeNull();
  });

  it('drops a step whose target is still missing after getting ready', async () => {
    tours.start('x', [
      { title: 'A', text: [] },
      { target: '#nowhere', title: 'B', text: [], before: () => {} },
      { title: 'C', text: [] },
    ]);
    await flush();
    tours.next();
    await flush();
    expect(state!.steps.map(s => s.title)).toEqual(['A', 'C']);
    expect(state!.index).toBe(1);
  });

  it('replays the page’s tour without the welcome card', async () => {
    document.cookie = 'site_tour_recipes=seen;path=/';
    tours.offer('recipes', steps);
    await flush();
    expect(state).toBeNull();
    tours.replay();
    await flush();
    expect(titles()).toEqual(['One', 'Two', 'Optional']);
  });
});
