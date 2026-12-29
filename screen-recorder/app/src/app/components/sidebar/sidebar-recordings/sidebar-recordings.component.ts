import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar-recordings',
  standalone: true,
  imports: [],
  templateUrl: './sidebar-recordings.component.html',
  styleUrl: './sidebar-recordings.component.scss'
})
export class SidebarRecordingsComponent {

}
