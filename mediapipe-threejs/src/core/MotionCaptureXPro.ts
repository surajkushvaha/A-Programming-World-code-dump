import {AnimationManager} from "./AnimationManager";
import {CameraManager} from "./CameraManager";
import {LightManager} from "./LightManager";
import { WebGLRenderer } from "three";
import ModelLoader from "./ModelLoader";
import {SceneManager,SceneManageOptions} from "./SceneManager";

export class MotionCaptureXPro {
    protected _renderer: WebGLRenderer;
    private _scenes: SceneManager[] = [];
    private _activeSceneIndex: number = 0;

    constructor(renderer: WebGLRenderer) {
        this._renderer = renderer;
    }

    public createScene(sceneManageOptions?: SceneManageOptions): SceneManager {
        const scene = new SceneManager(this._renderer, sceneManageOptions);
        this._scenes.push(scene);
        return scene;
    }

    public setActiveScene(index: number) {
        this._activeSceneIndex = index;
    }

    public getActiveScene(): SceneManager {
        return this._scenes[this._activeSceneIndex];
    }

    public getAllScenes(): SceneManager[] {
        return this._scenes;
    }

    public dispose(): void {
        this._renderer.dispose();
    }
}
