import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VideoCallComponent } from './video-call/video-call.component';
import { AppSidebarComponent } from "./app-sidebar/app-sidebar.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, VideoCallComponent, AppSidebarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'video-call-frontend';
}
