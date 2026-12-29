import { Component, ElementRef, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CanvasSizeEnum, RenderCanvas } from '../../core/classes/render-canvas';

interface CanvasOption {
  width: number;
  height: number;
  backgroundColor: string;
  sources: MediaSource[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-canvas',
  standalone: false,
  templateUrl: './canvas.component.html',
  styleUrl: './canvas.component.scss'
})
export class CanvasComponent {
  @ViewChild('canvasHolder') canvasHolder!: ElementRef<HTMLDivElement>;
  canvas: HTMLCanvasElement | null = null;

  ngAfterViewInit() {
    this.createCanvas();
  }

  createCanvas() {
    this.canvas = new RenderCanvas(this.canvasHolder.nativeElement, {
      canvasSize: CanvasSizeEnum.WideLandscape,
      backgroundColor: 'black'
    }).getCanvas();
    console.log(this.canvas);
  }

}
