import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { MediaHandlerService } from '../../../services/media-handler.service';
import { APP_CONSTANT } from '../../../constants/app.constant';
import { CommonModule } from '@angular/common';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sidebar-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar-settings.component.html',
  styleUrls: ['./sidebar-settings.component.scss'],
})
export class SidebarSettingsComponent implements OnInit, OnDestroy {
  microphoneList!: MediaDeviceInfo[];
  cameraList!: MediaDeviceInfo[];
  videoStream!: MediaStream | null;
  audioStream!: MediaStream | null;
  deviceList!: any;
  selectedVideo!: string;
  selectedAudio!:string; 
  permissionStatus: any;
  constructor(public mediaHandlerService: MediaHandlerService) {}
  
  ngOnInit() {
    this.videoStream = this.mediaHandlerService.videoStream.value;
    this.audioStream = this.mediaHandlerService.audioStream.value;
    this.mediaHandlerService.permissionStatus.subscribe((status) => this.permissionStatus = status)
    this.mediaHandlerService.audioStream.subscribe((stream) => this.audioStream = stream);
    this.mediaHandlerService.videoStream.subscribe((stream) => this.videoStream = stream);
    this.mediaHandlerService.selectedVideoDeviceId.subscribe((deviceId) => this.selectedVideo = deviceId);
    this.mediaHandlerService.selectedAudioDeviceId.subscribe((deviceId) => this.selectedAudio = deviceId); 
    this.mediaHandlerService.availableDevices.subscribe((devices) => {
      this.microphoneList = this.mediaHandlerService.getAudioInputDevices();
      this.cameraList = this.mediaHandlerService.getVideoInputDevices();
      this.deviceList = [
        {
          type: 'Camera',
          list: this.cameraList,
          status: this.permissionStatus.camera,
        },
        {
          type: 'Microphone',
          list: this.microphoneList,
          status: this.permissionStatus.microphone,
        },
      ];
      console.log(this.deviceList);
    });
  }

  selectDevices(type: string, event?: any) {
    this.mediaHandlerService
      .updateMediaStream(
        type,
        event?.value
      )
  }

  isSelected(type: string, deviceId: string) {
    return type === 'camera'
      ? this.selectedVideo === deviceId
      : this.selectedAudio === deviceId;
  }

  ngOnDestroy() {
    this.mediaHandlerService.stopMediaStream(this.videoStream);
    this.mediaHandlerService.stopMediaStream(this.audioStream);
  }
}
