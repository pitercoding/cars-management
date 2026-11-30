import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MainContent } from './main-content';

describe('MainContent', () => {
  let fixture: ComponentFixture<MainContent>;

  const main = () => fixture.nativeElement.querySelector('main#main-content') as HTMLElement;
  const skipLink = () =>
    fixture.nativeElement.querySelector('a.visually-hidden-focusable') as HTMLAnchorElement;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(MainContent);
    // The menu reads the session from localStorage, which is empty here
    fixture.detectChanges();
  });

  it('wraps the routed page in a main landmark that can receive focus', () => {
    expect(main()).not.toBeNull();
    expect(main().getAttribute('tabindex')).toBe('-1');
    expect(main().querySelector('router-outlet')).not.toBeNull();
  });

  it('has a skip link as the first element, before the navigation', () => {
    const first = fixture.nativeElement.firstElementChild as HTMLElement;

    expect(first).toBe(skipLink());
    expect(skipLink().textContent).toContain('Skip to main content');
  });

  it('moves the focus to the main area instead of navigating when the skip link is used', () => {
    document.body.appendChild(fixture.nativeElement); // focus only works on attached elements
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });

    skipLink().dispatchEvent(event);

    expect(event.defaultPrevented).toBeTrue();
    expect(document.activeElement).toBe(main());
    fixture.nativeElement.remove();
  });
});
