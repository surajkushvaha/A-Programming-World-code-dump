import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { WebrtcService } from '../webrtc.service';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-video-call',
  standalone: true,
  imports: [RouterOutlet,CommonModule,FormsModule],
  templateUrl: './video-call.component.html',
  styleUrls: ['./video-call.component.css'],
})
export class VideoCallComponent {
  localVideo: any;
  remoteVideo: any;
  username!: string;
  targetUsername!: string;

  constructor(private webrtcService: WebrtcService) {}

  async ngAfterViewInit() {
    this.localVideo = document.getElementById('localVideo');
    this.remoteVideo = document.getElementById('remoteVideo');
    this.webrtcService.remoteObservable.subscribe((remoteStream) => {
          this.remoteVideo.srcObject = remoteStream;
    })
    // Initialize local media stream
    await this.webrtcService.initLocalStream();

    // Attach the local stream to the video element
    this.localVideo.srcObject = this.webrtcService.localStream;

    // Attach the remote stream to the video element
    
  }

  // Register the user with a username
  registerUser() {
    this.webrtcService.register(this.username);
  }

  // Start the call with the target user
  startCall() {
    this.webrtcService.makeCall(this.targetUsername);
  }
}
