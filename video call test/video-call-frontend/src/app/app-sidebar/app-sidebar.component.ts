import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AppChatComponent } from "../app-chat/app-chat.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-app-sidebar',
  standalone: true,
  imports: [AppChatComponent],
  templateUrl: './app-sidebar.component.html',
  styleUrl: './app-sidebar.component.css'
})
export class AppSidebarComponent {

}
