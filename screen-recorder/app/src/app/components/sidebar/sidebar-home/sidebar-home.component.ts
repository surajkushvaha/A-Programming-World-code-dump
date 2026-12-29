import { CommonModule } from '@angular/common';
import { Component, ViewChild, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MediaHandlerService } from '../../../services/media-handler.service';
import { APP_CONSTANT } from '../../../constants/app.constant';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sidebar-home.component.html',
  styleUrl: './sidebar-home.component.scss',
})
export class SidebarHomeComponent {
  isNewRecording = false;
  recordingState = {
    isRecordingStarted: false,
    isRecordingPaused: false,
    isCameraSelected: false,
    isMicrophoneSelected: false,
    isScreenSelected: false,
  };
  videoMode: string = 'videoonly'; // Default to video only
  audioMode: string = 'mute'; // Default to mute

  recordingName: any = {
    isEditMode: false,
    name: 'Recording-' + new Date().getTime(),
  };
  @ViewChild('namingForm') namingForm!: any;
  constructor(private mediaHandlerService: MediaHandlerService) {}
  // Detect video mode change
  async onVideoModeChange() {
    console.log('Video mode changed:', this.videoMode);
    if(this.videoMode.includes('screen')){
      let screenStream = await this.mediaHandlerService.getStreamFromDisplay(true);
      this.mediaHandlerService.displayStream.next(screenStream);
    }
    // You can add any other logic here, such as updating the UI or triggering actions based on the new mode
  }

  // Detect audio mode change
  onAudioModeChange() {
    console.log('Audio mode changed:', this.audioMode);
    // Similarly, you can perform additional logic when the audio mode changes
  }
  handleName(namingForm: any) {
    if (!this.recordingName.isEditMode) {
      this.recordingName.isEditMode = true;
      this.namingForm.nativeElement.focus();
    } else {
      this.recordingName.isEditMode = false;
    }
  }
  async createNewRecording() {
    this.isNewRecording = true;
    let videoStream =
      await this.mediaHandlerService.getStreamFromSelectedDevice(
        APP_CONSTANT.PERMISSIONS.CAMERA,
        this.mediaHandlerService.selectedVideoDeviceId.value
      );
    let audioStream =
      await this.mediaHandlerService.getStreamFromSelectedDevice(
        APP_CONSTANT.PERMISSIONS.MICROPHONE,
        this.mediaHandlerService.selectedAudioDeviceId.value
      );
    this.mediaHandlerService.videoStream.next(videoStream);
    this.mediaHandlerService.audioStream.next(audioStream);
  }

  handlePauseResumeRecording() {
    if (this.recordingState.isRecordingPaused) {
      this.recordingState.isRecordingPaused = false;
    } else {
      this.recordingState.isRecordingPaused = true;
    }
  }

  handleStartStopRecording() {
    if (this.recordingState.isRecordingStarted) {
      this.recordingState.isRecordingStarted = false;
      this.recordingState.isRecordingPaused = false;
      this.isNewRecording = false;
      this.mediaHandlerService.clear();
    } else {
      this.recordingState.isRecordingStarted = true;
    }
  }
}
