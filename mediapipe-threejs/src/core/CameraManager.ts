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
    private _camera!: (PerspectiveCamera | OrthographicCamera);
    private activeCameraIndex: number = 0;
    private scene: Scene;

    constructor(scene: Scene) {
        this.scene = scene;
        logger.log('CameraManager initialized');
    }

    public addCamera(kind: CameraKind, config: CameraConfig): void {
        this._camera = this._createCamera(kind, config);
        this._setupCameraProps(config);
    }

    public updateCamera(config: CameraConfig): void {
        const cam = this._camera;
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
        this._setupCameraProps(config);
        cam.updateWorldMatrix(true, true);
        cam.updateProjectionMatrix();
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

    private _setupCameraProps(config: CameraConfig): void {
        this._camera.position.set(config.posX, config.posY, config.posZ);
        this._camera.rotation.set(config.rotX, config.rotY, config.rotZ);
        this._camera.zoom = config.zoom;
        this._camera.up.set(config.upX, config.upY, config.upZ);
        this._camera.updateProjectionMatrix();
    }


    public resize(width: number, height: number) {
        if (this._camera instanceof PerspectiveCamera) {
            this._camera.aspect = width / height;
        }

        this._camera.updateProjectionMatrix();
    }
}
