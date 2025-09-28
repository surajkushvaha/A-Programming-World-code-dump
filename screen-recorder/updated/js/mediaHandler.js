"use strict";
import { FFmpeg } from "../assets/ffmpeg/package/dist/esm/index.js";
import { fetchFile } from "../assets/util/package/dist/esm/index.js";

const PERMISSION = { CAMERA: 'camera', MICROPHONE: 'microphone', SCREEN: 'display-capture' };
const PERMISSION_STATUS = { GRANTED: 'granted', PROMPT: 'prompt', DENIED: 'denied' };

const defaultConstraints = {
    "camera": {
        video: {
            facingMode: 'user',
            width: { ideal: 1280, max: 1920 },
            height: { ideal: 720, max: 1080 },
            frameRate: { ideal: 30, max: 60 },
            aspectRatio: 1.777777778
        }
    },
    "microphone": {
        audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: { ideal: 48000, min: 22050 },
            channelCount: { ideal: 2, min: 1 }
        }
    },
    "display-capture": {
        video: {
            displaySurface: 'monitor',
            logicalSurface: true,
            cursor: 'always',
            width: { max: 1920 },
            height: { max: 1080 },
            frameRate: { max: 30 }
        },
        audio: {
            echoCancellation: true,
            noiseSuppression: true
        }
    }
};

class MediaHandler {
    constructor() {
        this.reset();
    }

    reset() {
        this.screenData = [];
        this.videoData = [];
        this.audioData = [];
        this.currentDevice = {
            currentAudioDevice: null,
            currentVideoDevice: null,
        };
        this.isDownloadSeprate = false;

        this.microphoneMedia = null;
        this.cameraMedia = null;
        this.displayMedia = null;
        this.cameraRecorder = null;
        this.screenRecorder = null;
        this.canvasRecorder = null;
        this.microphoneRecorder = null;
        this.cameraChunks = [];
        this.screenChunks = [];
        this.canvasChunks = [];
        this.microphoneChunks = [];
        this.cameraDevice = [];
        this.microphoneDevice = [];
    }

    get currentDevice() {
        return this._currentDevice;
    }

    set currentDevice(value) {
        this._currentDevice = value;
    }

    async checkPermissions() {
        const permissionChecks = Object.values(PERMISSION).map(name => navigator.permissions.query({ name }));
        const results = await Promise.all(permissionChecks);
        return results.reduce((obj, result, index) => {
            obj[Object.keys(PERMISSION)[index]] = result.state;
            return obj;
        }, {});
    }

    async getAvailableDevices() {
        const devices = await navigator.mediaDevices.enumerateDevices();
        this.cameraDevice = devices.filter(device => device.kind === 'videoinput' && device.deviceId);
        this.microphoneDevice = devices.filter(device => device.kind === 'audioinput' && device.deviceId);
    }

    getMediaConstraints(permission, deviceId) {
        const constraints = { ...defaultConstraints[permission] };
        if (deviceId) {
            constraints[permission === PERMISSION.CAMERA ? 'video' : 'audio'] = {
                ...constraints[permission === PERMISSION.CAMERA ? 'video' : 'audio'],
                deviceId: { exact: deviceId }
            };
        }
        return constraints;
    }

    async manageMediaStream(permission, deviceId = null) {
        const permissionObj = await this.checkPermissions();
        if (permissionObj[permission] !== PERMISSION_STATUS.GRANTED || !this.getMediaStream(permission)) {
            await this.askMediaPermission(permission, deviceId);
            await this.getAvailableDevices();
        }
    }

    async askMediaPermission(permission, deviceId) {
        try {
            const constraints = this.getMediaConstraints(permission, deviceId);
            if (permission === PERMISSION.CAMERA) {
                this.cameraMedia = await navigator.mediaDevices.getUserMedia(constraints);
                this.currentDevice.currentVideoDevice = this.cameraDevice.find(device => device.deviceId === this.cameraMedia.getVideoTracks()[0].getSettings().deviceId);
            } else if (permission === PERMISSION.MICROPHONE) {
                this.microphoneMedia = await navigator.mediaDevices.getUserMedia(constraints);
                this.currentDevice.currentAudioDevice = this.microphoneDevice.find(device => device.deviceId === this.microphoneMedia.getAudioTracks()[0].getSettings().deviceId);
            } else if (permission === PERMISSION.SCREEN) {
                this.displayMedia = await navigator.mediaDevices.getDisplayMedia(constraints);
            }
        } catch (e) {
            console.error(`Error asking for ${permission} permission:`, e);
        }
    }

    getMediaStream(permission) {
        switch (permission) {
            case PERMISSION.CAMERA:
                return this.cameraMedia;
            case PERMISSION.MICROPHONE:
                return this.microphoneMedia;
            case PERMISSION.SCREEN:
                return this.displayMedia;
            default:
                return null;
        }
    }

    stopMediaStream(permission) {
        const mediaStream = this.getMediaStream(permission);
        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
            if (permission === PERMISSION.CAMERA) {
                this.cameraMedia = null;
            } else if (permission === PERMISSION.MICROPHONE) {
                this.microphoneMedia = null;
            } else if (permission === PERMISSION.SCREEN) {
                this.displayMedia = null;
            }
        }
    }

    async startCamera() {
        await this.manageMediaStream(PERMISSION.CAMERA);
    }

    async startMicrophone() {
        await this.manageMediaStream(PERMISSION.MICROPHONE);
    }

    async shareScreen() {
        await this.manageMediaStream(PERMISSION.SCREEN);
    }

    async stopCamera() {
        this.stopMediaStream(PERMISSION.CAMERA);
    }

    async stopMicrophone() {
        this.stopMediaStream(PERMISSION.MICROPHONE);
    }

    async stopScreen() {
        this.stopMediaStream(PERMISSION.SCREEN);
    }

    async pauseSystemAudio() {
        if (this.displayMedia) {
            this.displayMedia.getAudioTracks().forEach(track => track.enabled = false);
        }
    }

    async resumeSystemAudio() {
        if (this.displayMedia) {
            this.displayMedia.getAudioTracks().forEach(track => track.enabled = true);
        }
    }

    async startRecording(data = { camera: false, microphone: false, screen: false, canvas: { canvas: null } }) {
        this.clear();

        if (data.camera) {
            const stream = new MediaStream();
            if (this.cameraMedia) stream.addTrack(this.cameraMedia.getVideoTracks()[0]);
            if (this.microphoneMedia) stream.addTrack(this.microphoneMedia.getAudioTracks()[0]);
            this.cameraRecorder = this.createRecorder(stream, 'camera');
            this.cameraChunks = [];
            this.cameraRecorder.start()
        }

        if (data.microphone) {
            const stream = new MediaStream();
            if (this.microphoneMedia) stream.addTrack(this.microphoneMedia.getAudioTracks()[0]);
            this.microphoneRecorder = this.createRecorder(stream, 'microphone');
            this.microphoneChunks = [];
            this.microphoneRecorder.start()
        }

        if (data.screen) {
            const stream = new MediaStream();
            if (this.displayMedia) stream.addTrack(this.displayMedia.getVideoTracks()[0]);
            if (this.displayMedia.getAudioTracks().length > 0) stream.addTrack(this.displayMedia.getAudioTracks()[0]);
            this.screenRecorder = this.createRecorder(stream, 'screen');
            this.screenChunks = [];
            this.screenRecorder.start()
        }

        if (data.canvas.canvas) {
            const stream = data.canvas.canvas.captureStream(30);
            if (this.microphoneMedia.getAudioTracks().length > 0) stream.addTrack(this.microphoneMedia.getAudioTracks()[0]);
            if (this.displayMedia.getAudioTracks().length > 0) stream.addTrack(this.displayMedia.getAudioTracks()[0]);
            this.canvasRecorder = this.createRecorder(stream, 'canvas');
            this.canvasChunks = [];
            this.canvasRecorder.start()
        }
    }

    createRecorder(stream, type) {
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = e => {
            switch (type) {
                case 'camera':
                    this.cameraChunks.push(e.data);
                    break;
                case 'microphone':
                    this.microphoneChunks.push(e.data);
                    break;
                case 'screen':
                    this.screenChunks.push(e.data);
                    break;
                case 'canvas':
                    this.canvasChunks.push(e.data);
                    break;
            }
        };
        return recorder;
    }

    async stopRecording() {
        await Promise.all([
            this.cameraRecorder ? this.stopRecorder(this.cameraRecorder) : Promise.resolve(),
            this.microphoneRecorder ? this.stopRecorder(this.microphoneRecorder) : Promise.resolve(),
            this.screenRecorder ? this.stopRecorder(this.screenRecorder) : Promise.resolve(),
            this.canvasRecorder ? this.stopRecorder(this.canvasRecorder) : Promise.resolve()
        ]);
    }

    stopRecorder(recorder) {
        return new Promise(resolve => {
            recorder.onstop = () => resolve();
            recorder.stop();
        });
    }

    async pauseRecording() {
        await Promise.all([
            this.cameraRecorder ? this.pauseRecorder(this.cameraRecorder) : Promise.resolve(),
            this.screenRecorder ? this.pauseRecorder(this.screenRecorder) : Promise.resolve(),
            this.microphoneRecorder ? this.pauseRecorder(this.microphoneRecorder) : Promise.resolve(),
            this.canvasRecorder ? this.pauseRecorder(this.canvasRecorder) : Promise.resolve()
        ]);
    }

    pauseRecorder(recorder) {
        return new Promise(resolve => {
            recorder.onpause = () => resolve();
            recorder.pause();
        });
    }

    async resumeRecording() {
        await Promise.all([
            this.cameraRecorder ? this.resumeRecorder(this.cameraRecorder) : Promise.resolve(),
            this.microphoneRecorder ? this.resumeRecorder(this.microphoneRecorder) : Promise.resolve(),
            this.screenRecorder ? this.resumeRecorder(this.screenRecorder) : Promise.resolve(),
            this.canvasRecorder ? this.resumeRecorder(this.canvasRecorder) : Promise.resolve()
        ]);
    }

    resumeRecorder(recorder) {
        return new Promise(resolve => {
            recorder.onresume = () => resolve();
            recorder.resume();
        });
    }

    async capturePhoto() {
        if (!this.cameraMedia) return null;
        const track = this.cameraMedia.getVideoTracks()[0];
        const imageCapture = new ImageCapture(track);
        try {
            const blob = await imageCapture.takePhoto();
            return URL.createObjectURL(blob);
        } catch (error) {
            console.error('Photo capture error:', error);
            return null;
        }
    }

    async captureScreen() {
        if (!this.displayMedia) return null;
        const track = this.displayMedia.getVideoTracks()[0];
        const imageCapture = new ImageCapture(track);
        try {
            const imageBitmap = await imageCapture.grabFrame();
            const canvas = document.createElement('canvas');
            canvas.width = imageBitmap.width;
            canvas.height = imageBitmap.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(imageBitmap, 0, 0);
            return canvas.toDataURL();
        } catch (error) {
            console.error('Screen capture error:', error);
            return null;
        }
    }

    clear() {
        this.cameraChunks = [];
        this.screenChunks = [];
        this.canvasChunks = [];
        this.microphoneChunks = [];
    }


    async fixSeekableVideo(blob) {
        const ffmpeg = new FFmpeg();

        await ffmpeg.load({
            coreURL: "/assets/core-mt/package/dist/esm/ffmpeg-core.js",
        });

        const inputName = 'input.webm';
        const outputName = 'output.webm';

        ffmpeg.FS('writeFile', inputName, await fetchFile(blob));

        await ffmpeg.run('-i', inputName, '-c', 'copy', outputName);

        const data = ffmpeg.FS('readFile', outputName);

        const fixedBlob = new Blob([data.buffer], { type: 'video/webm' });

        ffmpeg.FS('unlink', inputName);
        ffmpeg.FS('unlink', outputName);

        return fixedBlob;
    }


    async downloadVideo(type = 'canvas') {
        let blob = null;
        if (type === 'canvas') blob = new Blob(this.canvasChunks, { type: 'video/webm' });
        else if (type === 'camera') blob = new Blob(this.cameraChunks, { type: 'video/webm' });
        else if (type === 'screen') blob = new Blob(this.screenChunks, { type: 'video/webm' });
        else if (type === 'microphone') blob = new Blob(this.microphoneChunks, { type: 'audio/webm' });

        // const fixedBlob = await this.fixSeekableVideo(blob);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-recording.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

export default MediaHandler;
