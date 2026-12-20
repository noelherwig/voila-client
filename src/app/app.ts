import { Component } from '@angular/core';
import { Shell } from './core/shell/shell';

/** Root component of the application. It shows the application shell. */
@Component({
  selector: 'app-root',
  imports: [Shell],
  templateUrl: './app.html',
})
export class App {}
