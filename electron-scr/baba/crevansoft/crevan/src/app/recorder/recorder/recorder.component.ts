import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MediaServiceService } from '../../core/services';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-recorder',
  standalone: false,

  templateUrl: './recorder.component.html',
  styleUrl: './recorder.component.scss'
})
export class RecorderComponent {
  isCameraOn: boolean = false;
  isMicrophoneOn: boolean = false;
  isRecording: boolean = false;
  isPaused: boolean = false;
  constructor(private mediaService: MediaServiceService) {
  }

  ngOnInit() {
    this.isCameraOn = this.mediaService.isCameraOn;
    this.isMicrophoneOn = this.mediaService.isMicrophoneOn;
  }
  async toggleCamera() {
    await this.mediaService.toggleCameraStatus();
    this.isCameraOn = this.mediaService.isCameraOn;
    // this.isCameraOn = !this.isCameraOn;
  }

  async toggleMicrophone() {
    await this.mediaService.toggleMicrophoneStatus();
    this.isMicrophoneOn =  this.mediaService.isMicrophoneOn;
    // this.isMicrophoneOn = !this.isMicrophoneOn;
  }

  toggleStartStopRecording() {
    this.mediaService.toggleRecordingStatus();
    this.isRecording = this.mediaService.isRecording;
    // this.isRecording = !this.isRecording;
  }

  togglePauseResumeRecording() {
    this.mediaService.togglePauseResumeRecording();
    this.isPaused = this.mediaService.isPaused;
    // this.isPaused = !this.isPaused;
  }
}
