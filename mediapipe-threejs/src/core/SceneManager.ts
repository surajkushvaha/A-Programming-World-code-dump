import {
    Color,
    Object3D,
    Scene,
    Texture,
    CubeTexture,
    WebGLRenderer,
    Camera,
    Light
} from "three";
import { logger } from "../utils";
import { CameraManager } from "./CameraManager";
import { LightManager } from "./LightManager";

export interface SceneManageOptions {
    scene?: Scene,
    camera?: Camera,
    light?: Light,
    model?: Object3D
}
export class SceneManager {
    private _cameras: CameraManager[] = [];
    private _lights: LightManager[] = [];
    private _scene: Scene;
    private _sceneManageOptions: SceneManageOptions = {};

    constructor(renderer: WebGLRenderer, sceneManageOptions?: SceneManageOptions) {
        this._sceneManageOptions = sceneManageOptions || {};
        this._scene = this.createDefaultScene();
    }

    private createDefaultScene(): Scene {
        let scene = new Scene();
        if (this._sceneManageOptions.scene) {
            scene.name = this._sceneManageOptions.scene.name;
            scene.background = this._sceneManageOptions.scene.background;
            return scene;
        }
        scene.name = "Default Scene";
        scene.background = new Color(0x000000);
        logger.log('Created default scene');
        return scene;
    }
    
    private addCamera(){
        const camera =  new CameraManager(this._scene);
        this._cameras.push(camera);
    }

    dispose(): void {
    }

}
