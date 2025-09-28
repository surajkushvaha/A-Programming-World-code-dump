import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { APP_CONSTANT } from '../constants/app.constant';

@Injectable({
  providedIn: 'root',
})
export class MediaHandlerService {
  public availableDevices: BehaviorSubject<MediaDeviceInfo[]> =
    new BehaviorSubject<MediaDeviceInfo[]>([]);
  public videoStream: BehaviorSubject<MediaStream | null> =
    new BehaviorSubject<MediaStream | null>(null);
  public audioStream: BehaviorSubject<MediaStream | null> =
    new BehaviorSubject<MediaStream | null>(null);
  public displayStream: BehaviorSubject<MediaStream | null> =
    new BehaviorSubject<MediaStream | null>(null);
  public selectedVideoDeviceId: BehaviorSubject<string> =
    new BehaviorSubject<string>(localStorage.getItem('camera') || '');
  public selectedAudioDeviceId: BehaviorSubject<string> =
    new BehaviorSubject<string>(localStorage.getItem('microphone') || '');
  public permissionStatus: BehaviorSubject<any> = new BehaviorSubject<any>({
    camera: { status: 'pending', msg: 'Please Allow Access' },
    microphone: { status: 'pending', msg: 'Please Allow Access' },
  });

  constructor() {
    if (!this.checkNavigatorSupport()) {
      throw new Error('Browser does not support media devices');
    }
    this.initializeMediaDevices();
  }

  async initializeMediaDevices() {
    this.eventsBinding();
    // let videoStream = await this.getStreamFromSelectedDevice(
    //   APP_CONSTANT.PERMISSIONS.CAMERA,
    //   this.selectedVideoDeviceId.value
    // );
    // let audioStream = await this.getStreamFromSelectedDevice(
    //   APP_CONSTANT.PERMISSIONS.MICROPHONE,
    //   this.selectedAudioDeviceId.value
    // );
    // this.videoStream.next(videoStream);
    // this.audioStream.next(audioStream);
    await this.getAllMediaDevices();
    this.checkPermissions().then((status) => {
      Object.keys(status).forEach((permission) => {
        this.updatePermissionStatus(
          permission?.toLowerCase(),
          status[permission]
        );
      });
    });
  }

  private checkNavigatorSupport() {
    return (
      'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices
    );
  }

  private async getAllMediaDevices() {
    let availableDevices = await navigator.mediaDevices.enumerateDevices();
    this.availableDevices.next(availableDevices);
    return availableDevices;
  }

  private eventsBinding() {
    navigator.mediaDevices.addEventListener('devicechange', () => {
      this.getAllMediaDevices();
    });
  }

  getAudioInputDevices() {
    console.log(
      this.availableDevices.value.filter(
        (device) => device.kind === 'audioinput' && device.deviceId
      )
    );
    return this.availableDevices.value.filter(
      (device) => device.kind === 'audioinput' && device.deviceId
    );
  }

  getVideoInputDevices() {
    return this.availableDevices.value.filter(
      (device) => device.kind === 'videoinput' && device.deviceId
    );
  }

  async checkPermissions() {
    const permissionChecks = Object.values(APP_CONSTANT.PERMISSIONS).map(
      (name: any) => navigator.permissions.query({ name })
    );
    const results = await Promise.all(permissionChecks);
    return results.reduce((obj: any, result: any, index: number) => {
      obj[Object.keys(APP_CONSTANT.PERMISSIONS)[index]] = result.state;
      return obj;
    }, {});
  }

  private updatePermissionStatus(permission: string, status: string) {
    if (permission != 'camera' && permission != 'microphone') return;
    this.permissionStatus.value[permission].msg =
      status === 'granted'
        ? 'Granted'
        : status === 'prompt'
        ? 'Pending'
        : 'Denied';
    this.permissionStatus.value[permission].status =
      status === 'granted'
        ? 'success'
        : status === 'prompt'
        ? 'pending'
        : 'failure';
  }

  async getStreamFromSelectedDevice(
    permission: string,
    deviceId?: string
  ): Promise<MediaStream> {
    const constraints: MediaStreamConstraints = {};

    if (permission === APP_CONSTANT.PERMISSIONS.CAMERA) {
      if (deviceId) {
        const videoDevices = await this.getVideoInputDevices();
        const validDevice = videoDevices.find(
          (device) => device.deviceId === deviceId
        );
        constraints.video = validDevice
          ? { deviceId: { exact: deviceId } }
          : true;
      } else {
        constraints.video = true;
      }
    } else if (permission === APP_CONSTANT.PERMISSIONS.MICROPHONE) {
      if (deviceId === 'default' || deviceId === 'communication') {
        constraints.audio = { deviceId: { ideal: deviceId } };
      } else if (deviceId) {
        const audioDevices = await this.getAudioInputDevices();
        const validDevice = audioDevices.find(
          (device) => device.deviceId === deviceId
        );
        constraints.audio = validDevice
          ? { deviceId: { exact: deviceId } }
          : true;
      } else {
        constraints.audio = true;
      }
    }
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error: any) {
      if (error.name === 'OverconstrainedError') {
        console.warn(
          'OverconstrainedError: Device ID constraint could not be satisfied, retrying with default device.'
        );
        if (permission === APP_CONSTANT.PERMISSIONS.CAMERA) {
          constraints.video = true;
        } else if (permission === APP_CONSTANT.PERMISSIONS.MICROPHONE) {
          constraints.audio = true;
        }
        return await navigator.mediaDevices.getUserMedia(constraints);
      } else {
        console.error('Error accessing media device: ', error);
        await this.getAllMediaDevices();
        this.checkPermissions().then((status) => {
          Object.keys(status).forEach((permission) => {
            this.updatePermissionStatus(
              permission?.toLowerCase(),
              status[permission]
            );
          });
        });
        throw error;
      }
    }
  }

  async getStreamFromDisplay(audio: boolean) {
    try {
      return navigator.mediaDevices.getDisplayMedia({ video: true, audio: audio });
    } catch (error) {
      console.error('Error accessing media device: ', error);
      await this.getAllMediaDevices();
      this.checkPermissions().then((status) => {
        Object.keys(status).forEach((permission) => {
          this.updatePermissionStatus(
            permission?.toLowerCase(),
            status[permission]
          );
        });
      });
      throw error;
    }
  }

  updateMediaStream(type: string, deviceId: string) {
    this.getStreamFromSelectedDevice(type, deviceId).then((stream) => {
      if (type === 'camera') {
        deviceId ??= stream.getVideoTracks()[0].id;
        this.videoStream.next(stream);
        this.selectedVideoDeviceId.next(deviceId);
        localStorage.setItem('camera', this.selectedVideoDeviceId.value || '');
      } else if (type === 'microphone') {
        deviceId ??= stream.getAudioTracks()[0].id;
        this.audioStream.next(stream);
        this.selectedAudioDeviceId.next(deviceId);
        localStorage.setItem(
          'microphone',
          this.selectedAudioDeviceId.value || ''
        );
      }
    });
  }

  stopMediaStream(mediaStream: MediaStream | null | undefined) {
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
    }
  }

  clear() {
    this.stopMediaStream(this.videoStream.value);
    this.stopMediaStream(this.audioStream.value);
    this.videoStream.next(null);
    this.audioStream.next(null);
    this.selectedVideoDeviceId.next('');
    this.selectedAudioDeviceId.next('');
  }
}
