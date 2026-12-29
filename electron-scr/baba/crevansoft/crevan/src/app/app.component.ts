import { Component, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MediaServiceService, WindowServiceService } from './core/services';


@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'ui';
  videoSource: 'screen' | 'camera' = 'screen'; // Default to screen capture
  audioSource: 'microphone' = 'microphone'; // Default to microphone audio
  @ViewChild('video') video!: ElementRef<HTMLVideoElement>;
  constructor(private mediaService: MediaServiceService, private windowService: WindowServiceService) { }

  ngOnInit(): void {
  }
  closeWindow() {
    this.windowService.closeWindow();
  }

  startVideo() {
    // console.log(this.videoSource)
    navigator.mediaDevices.getDisplayMedia({
      // audio: true,
      // video: {
      //   width: 320,
      //   height: 240,
      //   frameRate: 30
      // }
    }).then(stream => {
      this.video.nativeElement.srcObject = stream
      this.video.nativeElement.onloadedmetadata = (e) => this.video.nativeElement.play()
    }).catch(e => console.log(e))
  }
  // onStartRecording() {
  //   this.mediaService.startRecording({ videoSource: this.videoSource, audioSource: this.audioSource });
  // }

  // onStopRecording() {
  //   this.mediaService.stopRecording();
  // }
  // stopVideo() {
  //   this.video.nativeElement.pause();
  // }
}
