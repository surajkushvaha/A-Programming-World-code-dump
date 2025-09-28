import { Component, ViewChild } from '@angular/core';
import { DotLottie } from '@lottiefiles/dotlottie-web';

@Component({
  selector: 'app-not-found',
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss',
})
export class NotFoundComponent {
  @ViewChild('canvas') canvas: any;
  ngAfterViewInit() {
    const dotLottie = new DotLottie({
      autoplay: true,
      loop: true,
      canvas: this.canvas.nativeElement,
      src: './assets/lottie/404.json', // or .json file
    });
  }
}
