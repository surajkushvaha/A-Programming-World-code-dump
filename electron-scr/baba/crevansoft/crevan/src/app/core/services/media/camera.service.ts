import { Injectable } from '@angular/core';
import { ElectronService } from '../electron/electron.service';
import { Camera } from '../../classes/camera';

@Injectable({
  providedIn: 'root'
})
export class CameraService {
  availableCameraDevices: MediaDeviceInfo[] = [];
  cameras : Map<string, Camera> = new Map<string, Camera>();

  async getAvailableCameras() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter((device: MediaDeviceInfo) => device.kind === 'videoinput' && device.deviceId && device.label);
      this.availableCameraDevices = cameras;
      console.log('Available Cameras:', this.availableCameraDevices);
    } catch (error) {
      console.error('Error fetching media devices:', error);
    }
  }

  addCamera(deviceId: string) {
    if (this.cameras.has(deviceId)) {
      console.log('Camera already exists:', deviceId);
      return;
    }
    const camera = new Camera(deviceId);
    this.cameras.set(deviceId, camera);
    console.log('Camera added:', deviceId);
  }

  
}
