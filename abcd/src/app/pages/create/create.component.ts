import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ScreenComponent } from "./screen/screen.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-create',
  imports: [ScreenComponent],
  templateUrl: './create.component.html',
  styleUrl: './create.component.scss'
})
export class CreateComponent {

}
