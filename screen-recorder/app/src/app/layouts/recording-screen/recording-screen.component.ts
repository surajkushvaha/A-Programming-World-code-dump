import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CanvasComponent } from "../../components/canvas/canvas.component";
import { PreviewComponent } from "../../components/preview/preview.component";

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-recording-screen',
  standalone: true,
  imports: [CanvasComponent, PreviewComponent],
  templateUrl: './recording-screen.component.html',
  styleUrl: './recording-screen.component.scss'
})
export class RecordingScreenComponent {

}
