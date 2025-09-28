import {
    Color,
    Object3D,
    Scene,
    Texture,
    CubeTexture
} from "three";
import { logger } from "../utils";

export class SceneManager {
    private scenes: Scene[] = [];
    private currentSceneIndex: number = 0;

    constructor() {
        this.addScene(this.createDefaultScene());
    }

    private createDefaultScene(): Scene {
        const scene = new Scene();
        scene.name = "Default Scene";
        scene.background = new Color(0x000000);
        logger.log('Created default scene');
        return scene;
    }

    public addScene(scene: Scene): void {
        if (!scene.name) {
            scene.name = `Scene ${this.scenes.length}`;
        }
        this.scenes.push(scene);
        this.forceUpdateScene();
        logger.log(`Added new scene: ${scene.name}`);
    }

    public removeScene(index: number): void {
        if (!this.isValidIndex(index)) {
            logger.error(`❌ Invalid scene index: ${index}`);
            return;
        }

        const removedScene = this.scenes.splice(index, 1)[0];
        logger.log(`Removed scene: ${removedScene.name}`);
        this.forceUpdateScene();
        if (this.currentSceneIndex >= this.scenes.length) {
            this.currentSceneIndex = Math.max(0, this.scenes.length - 1);
        }
    }

    public clearScenes(): void {
        logger.log('Clearing all scenes');
        this.scenes = [];
        this.currentSceneIndex = 0;
        this.addScene(this.createDefaultScene());
        logger.log('All scenes cleared, default scene added');
    }

    public getScene(index: number): Scene {
        if (!this.isValidIndex(index)) {
            logger.error(`❌ Invalid scene index: ${index}`);
            this.createDefaultScene();
            logger.warn(`Using default scene at index: ${index}`);
            index = this.currentSceneIndex || 0;
        }
        return this.scenes[index];
    }

    public getCurrentScene(): Scene {
        if (!this.isValidIndex(this.currentSceneIndex)) {
            logger.error(`❌ Invalid current scene index: ${this.currentSceneIndex}`);
            return this.createDefaultScene();
        }
        return this.scenes[this.currentSceneIndex];
    }

    public getAllScenes(): Scene[] {
        return [...this.scenes];
    }

    public switchScene(index: number): void {
        if (!this.isValidIndex(index)) {
            logger.error(`❌ Invalid scene index: ${index}`);
            return;
        }

        this.currentSceneIndex = index;
        this.forceUpdateScene();
        logger.log(`Switched to scene: ${this.getCurrentScene().name}`);
    }

    public updateSceneBackground(color: Color | Texture | CubeTexture | string | null): void {
        const current = this.getCurrentScene();
        if (current) {
            if (typeof color === "string") color = new Color(color);
            current.background = color;
            logger.log(`Updated background of scene: ${current.name} to ${color}`);
        } else {
            logger.warn("⚠️ No active scene to update background");
        }
        this.forceUpdateScene();
    }

    public addObjectToScene(object3D: Object3D, index: number): void {
        if (!object3D) {
            logger.error("❌ Object3D is null or undefined");
            return;
        }
        if (!this.isValidIndex(index)) {
            logger.error(`❌ Invalid scene index: ${index}`);
            return;
        }
        const scene = this.getScene(index);
        if (scene) {
            scene.add(object3D);
            logger.log(`Added object to scene: ${scene.name}`);
        } else {
            logger.error(`❌ Invalid scene index: ${index}`);
        }
        this.forceUpdateScene();
    }

    public removeObjectFromScene(object3D: Object3D, index: number): void {
        const scene = this.getScene(index);
        if (scene) {
            scene.remove(object3D);
            logger.log(`Removed object from scene: ${scene.name}`);
        } else {
            logger.error(`❌ Invalid scene index: ${index}`);
        }
        this.forceUpdateScene();
    }

    public moveObjectToScene(object3D: Object3D, fromIndex: number, toIndex: number): void {
        const fromScene = this.getScene(fromIndex);
        const toScene = this.getScene(toIndex);

        if (fromScene && toScene) {
            fromScene.remove(object3D);
            toScene.add(object3D);
            logger.log(`Moved object from scene: ${fromScene.name} to scene: ${toScene.name}`);
        } else {
            logger.error(`❌ Invalid scene indexes: ${fromIndex} or ${toIndex}`);
        }
        this.forceUpdateScene();
    }

    public getObjectsInScene(index: number): Object3D[] {
        const scene = this.getScene(index);
        return scene ? [...scene.children] : [];
    }

    public cloneScene(index: number): Scene | null {
        const original = this.getScene(index);
        if (!original) return null;

        const newScene = new Scene();
        newScene.name = `${original.name} Copy`;
        newScene.background = original.background;

        original.children.forEach(child => {
            const cloned = child.clone(true);
            newScene.add(cloned);
        });

        this.addScene(newScene);
        logger.log(`Cloned scene: ${original.name} as ${newScene.name}`);
        return newScene;
    }

    private isValidIndex(index: number): boolean {
        return index >= 0 && index < this.scenes.length;
    }

    public getActiveSceneIndex(): number {
        return this.currentSceneIndex;
    }

    private forceUpdateScene(): void {
        const currentScene = this.getCurrentScene();
        currentScene.updateMatrixWorld(true);
        logger.log(`Forced update on scene: ${currentScene.name}`);
    }
}
