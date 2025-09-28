import { Component, ViewChild, ViewContainerRef } from '@angular/core';

@Component({
  selector: 'app-popup-overlay',
  imports: [],
  templateUrl: './popup-overlay.component.html',
  styleUrl: './popup-overlay.component.scss'
})
export class PopupOverlayComponent {
  @ViewChild('modalContainer', { read: ViewContainerRef, static: true })
  container!: ViewContainerRef;

  clear() {
    this.container.clear();
  }
}
