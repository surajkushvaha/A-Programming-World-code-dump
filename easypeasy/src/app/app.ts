import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Alerts } from "./components/alerts/alerts";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  imports: [RouterOutlet, Alerts],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'easypeasy';
}
