import { Injectable } from '@angular/core';
import { ElectronService } from '../electron/electron.service';

@Injectable({
  providedIn: 'root'
})
export class MediaServiceService {
  public cameras: any[] = [];
  public microphones: any[] = [];
  public screenSources: any[] = [];
  public permissionStatus = {
    camera: 'prompt',
    microphone: 'prompt'
  }
  public cameraChunks: any[] = [];
  public microphoneChunks: any[] = [];
  public screenChunks: any[] = [];
  public canvasChunks: any[] = [];

  constructor(private electronService: ElectronService) {
    this.checkPermission();
    this.getMediaDevices();
    this.getScreenSources();
  }

  async getMediaDevices() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.cameras = devices.filter((device: any) => device.kind === 'videoinput');
      this.microphones = devices.filter((device: any) => device.kind === 'audioinput');
      console.log('Cameras:', this.cameras);
      console.log('Microphones:', this.microphones);
    } catch (error) {
      console.error('Error fetching media devices:', error);
    }
  }


  async getScreenSources() {
    try {
      if (!this.electronService.isElectron()) {
        console.error('This is not an electron app');
        return;
      }
      const sources = await this.electronService.getData('get-screen-sources');
      this.screenSources = sources;
      console.log('Screen/Window Sources:', this.screenSources);
    } catch (error) {
      console.error('Error fetching screen sources:', error);
    }
  }


  async checkPermission() {
    try {
      this.permissionStatus.camera = (await navigator.permissions.query({ name: 'camera' as any })).state;
      this.permissionStatus.microphone = (await navigator.permissions.query({ name: 'microphone' as any })).state;
      console.log('Camera Permission:', this.permissionStatus.camera);
      console.log('Microphone Permission:', this.permissionStatus.microphone);
    } catch (error) {
      console.error('Error checking camera permission:', error);
    }
  }

  isCameraOn: boolean = false;
  cameraStream: any;
  isMicrophoneOn: boolean = false;
  isScreenShareOn: boolean = false;
  microphoneStream: any;
  async toggleCameraStatus() {
    this.isCameraOn ? await this.turnOffCamera() : await this.turnOnCamera();
  }

  async turnOnCamera() {
    try {
      this.cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
      this.isCameraOn = true;
    } catch (error) {
      console.error('Error turning on camera:', error);
    }
  }

  async turnOffCamera() {
    try {
      this.cameraStream && await this.cameraStream.getTracks().forEach((track: any) => track.stop());
      this.isCameraOn = false;
    } catch (error) {
      console.error('Error turning off camera:', error);
    }
  }

  async toggleMicrophoneStatus() {
    this.isMicrophoneOn ? await this.turnOffMicrophone() : await this.turnOnMicrophone();
  }

  async turnOnMicrophone() {
    try {
      this.microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.isMicrophoneOn = true;
    } catch (error) {
      console.error('Error turning on microphone:', error);
    }
  }

  async turnOffMicrophone() {
    try {
      this.microphoneStream && this.microphoneStream.getTracks().forEach((track: any) => track.stop());
      this.isMicrophoneOn = false;
    } catch (error) {
      console.error('Error turning off microphone:', error);
    }
  }

  isRecording: boolean = false;
  async toggleRecordingStatus() {
    this.isRecording ? this.stopRecording() : this.startRecording();
  }

  async startRecording() {
    
  }

  async stopRecording() {
    
  }

  isPaused: boolean = false;
  async togglePauseResumeRecording() {
    this.isPaused ? this.resumeRecording() : this.pauseRecording();
  }

  async pauseRecording() {
  }

  async resumeRecording() {
 
  }

  async saveRecording() {
    
  }

  createRecorder(stream: any, chunks:any = []) {
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorder.ondataavailable = (event: any) => {
      chunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      console.log('Recording stopped');
    };
    return mediaRecorder;
  }

  
}
