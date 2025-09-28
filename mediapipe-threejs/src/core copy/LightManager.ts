import {
    AmbientLight,
    DirectionalLight,
    PointLight,
    SpotLight,
    Light,
    Scene
} from "three";
import {SceneManager} from "./SceneManager";
import { HelperUtils, logger } from "../utils";

interface LightOption {
    color: string;
    intensity: number;
    posX: number;
    posY: number;
    posZ: number;
    castShadow: boolean;
}

type LightType = 'Ambient' | 'Directional' | 'Point' | 'Spot';

export class LightManager {
    private lights: Light[] = [];
    private scene: SceneManager;

    constructor(scene: SceneManager) {
        this.scene = scene;
        logger.log('LightManager initialized');
    }

    public addLight(type: LightType, options: LightOption): number {
        let newLight: Light;

        switch (type) {
            case 'Ambient':
                newLight = new AmbientLight(options.color, options.intensity);
                break;
            case 'Directional':
                newLight = new DirectionalLight(options.color, options.intensity);
                break;
            case 'Point':
                newLight = new PointLight(options.color, options.intensity);
                break;
            case 'Spot':
                newLight = new SpotLight(options.color, options.intensity);
                break;
            default:
                logger.error(`Unsupported light type: ${type}`);
                throw new Error(`Unsupported light type: ${type}`);
        }

        newLight.castShadow = options.castShadow;
        newLight.position.set(options.posX, options.posY, options.posZ);

        this.lights.push(newLight);
        this.scene.addObjectToScene(newLight, this.scene.getActiveSceneIndex());
        this.forceUpdate();
        logger.log(`Added ${type} light at position (${options.posX}, ${options.posY}, ${options.posZ})`);
        return this.lights.length - 1;
    }

    public updateLight(index: number, options: LightOption): void {
        const light = this.lights[index];
        if (!light) {
            logger.error(`Light not found at index: ${index}`);
            return;
        }

        light.intensity = options.intensity;
        light.color.set(options.color);
        light.position.set(options.posX, options.posY, options.posZ);
        light.castShadow = options.castShadow;

        this.forceUpdate();
        logger.log(`Updated light at index: ${index} to position (${options.posX}, ${options.posY}, ${options.posZ})`);
    }

    public removeLight(index: number): void {
        const light = this.lights[index];
        if (!light) {
            logger.error(`Light not found at index: ${index}`);
            return;
        }

        this.scene.removeObjectFromScene(light, this.scene.getActiveSceneIndex());
        this.lights.splice(index, 1);
        this.forceUpdate();
        logger.log(`Removed light at index: ${index}`);
    }

    public toggleLightVisibility(index: number): void {
        const light = this.lights[index];
        if (!light) {
            logger.error(`Light not found at index: ${index}`);
            return;
        }

        light.visible = !light.visible;
        this.forceUpdate();
        logger.log(`Toggled visibility of light at index: ${index}. Now visible: ${light.visible}`);
    }

    public getAvailableLights(): Light[] {
        return this.lights;
    }

    public getCurrentActiveLights(): Light[] {
        return this.lights.filter(light => light.visible);
    }

    public disableAllLights(): void {
        this.lights.forEach(light => {
            light.visible = false;
            logger.log(`Disabled light at index: ${this.lights.indexOf(light)}`);
        });
        this.forceUpdate();
    }

    public enableAllLights(): void {
        this.lights.forEach(light => {
            light.visible = true;
            logger.log(`Enabled light at index: ${this.lights.indexOf(light)}`);
        });
        this.forceUpdate();
    }

    private forceUpdate(): void {
        this.lights.forEach(light => {
            light.updateMatrixWorld(true);
            logger.log(`Forced update on light at index: ${this.lights.indexOf(light)}`);
        });
    }
}
