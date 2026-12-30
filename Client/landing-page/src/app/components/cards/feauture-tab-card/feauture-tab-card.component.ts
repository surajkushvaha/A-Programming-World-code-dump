import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FeautureTabData } from '../../../interfaces/app.interface';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-feauture-tab-card',
  standalone: true,
  imports: [],
  templateUrl: './feauture-tab-card.component.html',
  styleUrl: './feauture-tab-card.component.scss'
})
export class FeautureTabCardComponent {
  @Input('data') featureTab!:FeautureTabData;
}
