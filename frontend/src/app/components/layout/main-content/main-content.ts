import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menu } from '../menu/menu';

@Component({
  selector: 'app-main-content',
  imports: [Menu, RouterOutlet],
  templateUrl: './main-content.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './main-content.scss',
})
export class MainContent {
  /**
   * Skip link: moves the focus to the main area. A plain href="#main-content" would
   * navigate away because the app uses <base href="/">.
   */
  skipToContent(event: Event): void {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }
}
