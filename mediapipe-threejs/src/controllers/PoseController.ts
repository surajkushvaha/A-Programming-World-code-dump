import { Pose, ResultsListener, NormalizedLandmarkList } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';

type PoseCallback = (landmarks: NormalizedLandmarkList) => void;

export class PoseController {
    private pose!: Pose;
    private videoElement: HTMLVideoElement;
    private camera!: Camera;
    public onPoseUpdate: PoseCallback | null = null;

    constructor() {
        this.videoElement = document.createElement('video');
        this.videoElement.style.display = 'none';
        document.body.appendChild(this.videoElement); // Can be hidden

        this.initPose();
    }

    private initPose() {
        this.pose = new Pose({
            locateFile: (file) =>
                `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
        });

        this.pose.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            smoothSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5,
        });

        this.pose.onResults(this.onResults as ResultsListener);
        this.startCamera();
    }

    private startCamera() {
        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await this.pose.send({ image: this.videoElement });
            },
            width: 640,
            height: 480,
        });

        this.camera.start();
    }

    private onResults(results: any) {
        if (results.poseLandmarks && this.onPoseUpdate) {
            this.onPoseUpdate(results.poseLandmarks);
        }
    }

    public stop() {
        this.camera?.stop();
        this.videoElement.remove();
    }
}
