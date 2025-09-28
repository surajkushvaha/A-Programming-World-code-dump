import { Component } from '@angular/core';
import { CanvasComponent } from "../../components/canvas/canvas.component";
import { PreviewComponent } from "../../components/preview/preview.component";

@Component({
  selector: 'app-recording-screen',
  standalone: true,
  imports: [CanvasComponent, PreviewComponent],
  templateUrl: './recording-screen.component.html',
  styleUrl: './recording-screen.component.scss'
})
export class RecordingScreenComponent {

}
