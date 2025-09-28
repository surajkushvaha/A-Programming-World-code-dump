import {
    PerspectiveCamera,
    OrthographicCamera,
    Object3D,
    Box3,
    Vector3,
    Scene
} from "three";
import {SceneManager} from "./SceneManager";
import { logger } from "../utils";

export interface CameraConfig {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    zoom: number;
    upX: number;
    upY: number;
    upZ: number;
    posX: number;
    posY: number;
    posZ: number;
    rotX: number;
    rotY: number;
    rotZ: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
}

export interface CameraKind {
    type: 'Perspective' | 'Orthographic';
}


export class CameraManager {
    private cameras: (PerspectiveCamera | OrthographicCamera)[] = [];
    private activeCameraIndex: number = 0;
    private scene: SceneManager;

    constructor(scene: SceneManager) {
        this.scene = scene;
        logger.log('CameraManager initialized');
    }

    public addCamera(kind: CameraKind, config: CameraConfig): void {
        const camera = this._createCamera(kind, config);
        this._setupCameraProps(camera, config);
        this.cameras.push(camera);
        this.scene.addObjectToScene(camera,this.scene.getActiveSceneIndex());
        logger.log(`Added ${kind.type} camera at position ${camera.position}`);
    }

    public updateCamera(config: CameraConfig, index: number): void {
        const cam = this.cameras[index];
        if (!cam) {
            logger.error(`Camera not found at index: ${index}`);
            return;
        }

        if (cam instanceof OrthographicCamera) {
            cam.left = config.left;
            cam.right = config.right;
            cam.top = config.top;
            cam.bottom = config.bottom;
        } else {
            cam.fov = config.fov;
            cam.aspect = config.aspect;
        }

        cam.near = config.near;
        cam.far = config.far;
        this._setupCameraProps(cam, config);
        cam.updateWorldMatrix(true, true);
        cam.updateProjectionMatrix();
        logger.log(`Updated camera at index: ${index}`);
    }

    public getActiveCamera(): PerspectiveCamera | OrthographicCamera {
        return this.cameras[this.activeCameraIndex];
    }

    public removeCamera(index: number): void {
        const cam = this.cameras[index];
        if (!cam) {
            logger.error(`Camera not found at index: ${index}`);
            return;
        }

        this.scene.removeObjectFromScene(cam, this.scene.getActiveSceneIndex());
        this.cameras.splice(index, 1);
        if (this.activeCameraIndex >= this.cameras.length) {
            this.activeCameraIndex = Math.max(0, this.cameras.length - 1);
        }
        logger.log(`Removed camera at index: ${index}`);
    }

    public switchCamera(index: number): void {
        if (index >= 0 && index < this.cameras.length) {
            this.activeCameraIndex = index;
            logger.log(`Switched to camera at index: ${index}`);
        } else {
            logger.error(`Invalid camera index: ${index}. Available cameras: ${this.cameras.length}`);
        }
    }

    public getAvailableCameras(): (PerspectiveCamera | OrthographicCamera)[] {
        return this.cameras;
    }

    public getCurrentActiveCamera(): PerspectiveCamera | OrthographicCamera {
        return this.cameras[this.activeCameraIndex];
    }

    private _createCamera(kind: CameraKind, config: CameraConfig): PerspectiveCamera | OrthographicCamera {
        if (kind.type === 'Orthographic') {
            return new OrthographicCamera(
                config.left,
                config.right,
                config.top,
                config.bottom,
                config.near,
                config.far
            );
        } else {
            return new PerspectiveCamera(
                config.fov,
                config.aspect,
                config.near,
                config.far
            );
        }
    }

    private _setupCameraProps(camera: PerspectiveCamera | OrthographicCamera, config: CameraConfig): void {
        camera.position.set(config.posX, config.posY, config.posZ);
        camera.rotation.set(config.rotX, config.rotY, config.rotZ);
        camera.zoom = config.zoom;
        camera.up.set(config.upX, config.upY, config.upZ);
        camera.updateProjectionMatrix();
        logger.log(`Setup camera at position ${camera.position} with rotation ${camera.rotation}`);
    }


    public resize(width: number, height: number) {
        const camera = this.cameras[this.activeCameraIndex];
        if (camera instanceof PerspectiveCamera) {
            camera.aspect = width / height;
        }

        camera.updateProjectionMatrix();
    }
}
