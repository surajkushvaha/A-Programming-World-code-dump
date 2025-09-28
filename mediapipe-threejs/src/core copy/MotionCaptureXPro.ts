import {AnimationManager} from "./AnimationManager";
import {CameraManager} from "./CameraManager";
import {LightManager} from "./LightManager";
import { WebGLRenderer } from "three";
import ModelLoader from "./ModelLoader";
import {SceneManager} from "./SceneManager";

export class MotionCaptureXPro {
    public readonly scene: SceneManager;
    public readonly renderer: WebGLRenderer;
    public readonly animationManager: AnimationManager;
    public readonly cameraManager: CameraManager;
    public readonly lightManager: LightManager;
    public readonly modelLoader: ModelLoader;

    constructor(renderer: WebGLRenderer) {
        this.renderer = renderer;
        this.scene = new SceneManager();

        this.cameraManager = new CameraManager(this.scene);
        this.animationManager = new AnimationManager();
        this.lightManager = new LightManager(this.scene);
        this.modelLoader = new ModelLoader(this.scene, this.animationManager);
    }

    public update(delta: number): void {
        this.animationManager.updateMixers(delta);
    }

    public render(): void {
        const activeCamera = this.cameraManager.getActiveCamera();
        if (activeCamera) {
            this.renderer.render(this.scene.getScene(this.scene.getActiveSceneIndex()), activeCamera);
        }
    }

    public resize(width: number, height: number): void {
        this.renderer.setSize(width, height);
        this.cameraManager.resize(width, height);
    }

    public dispose(): void {
        this.renderer.dispose();
    }
}
