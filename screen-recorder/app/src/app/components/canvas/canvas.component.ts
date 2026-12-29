import { MediaHandlerService } from './../../services/media-handler.service';
import { Component, ElementRef, ViewChild, AfterViewInit, Renderer2, viewChild, ChangeDetectionStrategy } from '@angular/core';
import createResizableDraggableDiv from '../../helpers/resizable-div';
interface Layers{
  name: string;
  media: MediaStream | null;
  index: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-canvas',
  standalone: true,
  imports: [],
  templateUrl: './canvas.component.html',
  styleUrl: './canvas.component.scss',
})
export class CanvasComponent {
  private canvasItem = viewChild.required<ElementRef<HTMLElement>>('canvasItem');
  private parentContainer = viewChild.required<ElementRef<HTMLElement>>('parentContainer');
  // @ViewChild('canvasItem', { static: false }) canvasItem!: ElementRef;
  // @ViewChild('parentContainer', { static: false }) parentContainer!: ElementRef;
  layers:Layers[] = [
    {
      name: 'screen',
      media: null,
      index: 0
    },
    {
      name: 'camera',
      media: null,
      index: 1
    }
  ]

  constructor(private el: ElementRef, private renderer: Renderer2,private mediaHandlerService: MediaHandlerService) {
    this.mediaHandlerService.displayStream.subscribe((stream) => {
      this.assignVideoForCanvas();
    });
    this.mediaHandlerService.videoStream.subscribe((stream) => {
      this.assignVideoForCanvas();
    });
  }

  ngAfterViewInit() {
    this.createCanvasOverlay();
  }

  createCanvasOverlay() {
    createResizableDraggableDiv(
      this.parentContainer().nativeElement,
      'miniscreen'
    );
  }

  renderCanvas(){
    
  }

  // renderCanvas() {
  //   document.querySelector('#canvas')?.remove();
  //   this.assignVideoForCanvas();
  //   if (!backgroundVideo) {
  //     console.error('One or more required elements are missing.');
  //     return;
  //   }
  //   const canvas = document.createElement('canvas');
  //   canvas.id = 'canvas';
  //   const ctx = canvas.getContext('2d');
  //   parentContainer.appendChild(canvas);
  // }
  // drawToCanvas() {
  //   assignVideoForCanvas();
  //   ctx.clearRect(0, 0, canvas.width, canvas.height);
  //   if (!backgroundVideo.videoWidth || !backgroundVideo.videoHeight) {
  //     requestAnimationFrame(this.drawToCanvas);
  //     return;
  //   }
  //   canvas.width = backgroundVideo.videoWidth;
  //   canvas.height = backgroundVideo.videoHeight;
  //   ctx.drawImage(backgroundVideo, 0, 0, canvas.width, canvas.height);
  //   if (miniscreenVideo) {
  //     miniscreen.classList.remove('hide');
  //     const ratio = {
  //       width: canvas.width / canvas.offsetWidth,
  //       height: canvas.height / canvas.offsetHeight,
  //     };
  //     ctx.drawImage(
  //       miniscreenVideo,
  //       ratio.width * miniscreen.offsetLeft,
  //       ratio.height * miniscreen.offsetTop,
  //       ratio.width * miniscreen.offsetWidth,
  //       ratio.height * miniscreen.offsetHeight
  //     );
  //   } else {
  //     miniscreen.classList.add('hide');
  //   }
  //   requestAnimationFrame(this.drawToCanvas);
  // }

  assignVideoForCanvas() {}
}
