import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Root component of the application. It shows the page of the route: the login or the shell. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {}
