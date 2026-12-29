import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-app-chat',
  standalone: true,
  imports: [],
  templateUrl: './app-chat.component.html',
  styleUrl: './app-chat.component.css'
})
export class AppChatComponent {

}
