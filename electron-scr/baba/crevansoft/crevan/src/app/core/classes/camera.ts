export class Camera {
    public camera: MediaStream | null = null;
    private deviceId: string;
    private mediaRecorder: MediaRecorder | null = null;
    private chunks: Blob[] = [];
    constructor(deviceId: string) {
        this.deviceId = deviceId;
        this.camera = null;
    }

    private init() {
        navigator.mediaDevices.getUserMedia({ video: {
            deviceId: { exact: this.deviceId },
            facingMode: 'user', // or 'environment' for back camera
            width: { ideal: 1280 },
            height: { ideal: 720 },
            frameRate: { ideal: 30, max: 60 },
            aspectRatio: { ideal: 16 / 9 }
            
        } })
            .then((stream) => {
                this.camera = stream;
                console.log('Camera is on:', stream);
            })
            .catch((error) => {
                console.error('Error accessing camera:', error);
            });
    }

    turnOff() {
        if (this.camera) {
            this.camera.getTracks().forEach((track) => track.stop());
            this.camera = null;

            console.log('Camera is off');
        }
    }

    turnOn() {
        if (!this.camera) {
            this.init();
        } else {
            console.log('Camera is already on');
        }
    }

    isCameraOn(): boolean {
        return this.camera !== null;
    }

    getCameraStream(): MediaStream | null {
        return this.camera;
    }

    getDeviceId(): string {
        return this.deviceId;
    }

    startRecording(){
        if (this.camera) {
        this.mediaRecorder = new MediaRecorder(this.camera);
            this.mediaRecorder.ondataavailable = (event) => {
                this.chunks.push(event.data);
            };
            this.mediaRecorder.start();
        }
    }

    stopRecording() {
        this.mediaRecorder?.stop();
    }

    onStopRecording(callback: ( chunks: Blob[] ) => void) {
        if (this.mediaRecorder) {
            this.mediaRecorder.onstop = () => {
                callback(this.chunks);
            };
        }
    }

    onStartRecording(callback: () => void) {
        if (this.mediaRecorder) {
            this.mediaRecorder.onstart = () => {
                callback();
            };
        }
    }

    onError(callback: (error: Error) => void) {
        if (this.mediaRecorder) {
            this.mediaRecorder.onerror = (event) => {
                callback(new Error(event.error.name));
            };
        }
    }

    getRecordedChunks(): Blob[] {
        return this.chunks;
    }

    reset() {
        this.chunks = [];
        this.mediaRecorder = null;
    }
}