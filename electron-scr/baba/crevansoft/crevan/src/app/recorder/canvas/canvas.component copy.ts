// import { Component, ElementRef, Input, ViewChild } from '@angular/core';
// import { Canvas, FabricImage, util } from 'fabric';

// interface CanvasOption {
//   width: number;
//   height: number;
//   backgroundColor: string;
//   sources: MediaSource[];
// }

// @Component({
//   selector: 'app-canvas',
//   standalone: false,
//   templateUrl: './canvas.component.html',
//   styleUrl: './canvas.component.scss'
// })
// export class CanvasComponent {
//   @ViewChild('canvasHolder') canvasHolder!: ElementRef<HTMLCanvasElement>;
//   @Input() canvasOption!: CanvasOption;
//   canvas: Canvas | null = null;
//   videos: HTMLVideoElement[] = [];

//   ngAfterViewInit() {
//     this.createVideoCanvas();
//   }

//   createVideoCanvas() {
//     this.canvas = new Canvas(this.canvasHolder.nativeElement);

//     this.canvas.selectionBorderColor = 'red';
//     this.canvas.selectionDashArray = [5, 5];
//     ['video1.mp4', 'video2.mp4'].forEach(path => {
//       this.createVideo(path);
//     });
//   }

//   createVideo(path: string) {
//     const videoEl = document.createElement('video');
//     videoEl.muted = true;
//     videoEl.src = path;
//     videoEl.play();
//     videoEl.style.display = 'none';
//     document.body.appendChild(videoEl);
//     videoEl.onloadedmetadata = () => {
//       videoEl.width = videoEl.videoWidth;
//       videoEl.height = videoEl.videoHeight;
//       const fabricImage = new FabricImage(videoEl, {
//         left: 0,
//         top: 0,
//         angle: 0,
//         originX: 'center',
//         originY: 'center',
//         objectCaching: false,
//         scaleX: 0.5,
//         scaleY: 0.5
//       });
//       this.canvas?.add(fabricImage);
//       this.updateVideoFrame(fabricImage, videoEl);
//     }
//     this.videos.push(videoEl);
//   }


//   updateVideoFrame(fabricImage: FabricImage, video: HTMLVideoElement) {
//     const update = () => {
//       this.canvas?.renderAll();
//       util.requestAnimFrame(update); // Continue updating the video frame
//     };
//     update();
//   }

// }
