import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FaqComponent } from "../components/faq/faq.component";
import { HeroComponent } from "../components/hero/hero.component";
import { APP_CONSTANTS } from '../../app.constants';
import { StaticsShowcaseComponent } from "../components/statics-showcase/statics-showcase.component";
import { DescriptionCardComponent } from "../components/cards/description-card/description-card.component";
import { FeautureTabCardComponent } from "../components/cards/feauture-tab-card/feauture-tab-card.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  standalone: true,
  imports: [FaqComponent, HeroComponent, StaticsShowcaseComponent, DescriptionCardComponent, FeautureTabCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  homePage = APP_CONSTANTS.PAGES.HOME;
}
