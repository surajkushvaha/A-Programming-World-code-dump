import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ReadMoreDirective } from '../../../directives/read-more-directive.directive';
import { CommonModule } from '@angular/common';
import { CardDescriptionData } from '../../../interfaces/app.interface';
import { SafeHtmlPipe } from '../../../pipes/safe-html.pipe';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-description-card',
  standalone: true,
  imports: [ReadMoreDirective, CommonModule,SafeHtmlPipe],
  templateUrl: './description-card.component.html',
  styleUrl: './description-card.component.scss'
})
export class DescriptionCardComponent {
  @Input() data: CardDescriptionData[] = [];
}
