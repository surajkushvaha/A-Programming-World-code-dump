import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AppComponent } from "../../app.component";
import { SidebarComponent } from "../sidebar/sidebar.component";
import { RecordingScreenComponent } from "../recording-screen/recording-screen.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-main',
  standalone: true,
  imports: [AppComponent, SidebarComponent, RecordingScreenComponent],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss'
})
export class MainComponent {
    isLoading: boolean = false;
}
