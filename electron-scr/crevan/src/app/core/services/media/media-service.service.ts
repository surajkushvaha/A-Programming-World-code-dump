import { Injectable } from '@angular/core';
import { ElectronService } from '../electron/electron.service';

@Injectable({
  providedIn: 'root'
})
export class MediaServiceService {
  public cameras: any[] = [];
  public microphones: any[] = [];
  public screenSources: any[] = [];
  constructor(private electronService: ElectronService) {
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
      const sources = await this.electronService.getData('get-screen-sources');
      this.screenSources = sources;
      console.log('Screen/Window Sources:', this.screenSources);
    } catch (error) {
      console.error('Error fetching screen sources:', error);
    }
  }
}
