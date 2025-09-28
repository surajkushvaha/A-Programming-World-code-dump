import { Object3D } from "three";

class ModelCache {
    private cache: Map<string, Object3D> = new Map();

    get(path: string): Object3D | undefined {
        return this.cache.get(path);
    }

    set(path: string, model: Object3D): void {
        this.cache.set(path, model);
    }

    has(path: string): boolean {
        return this.cache.has(path);
    }
}
export const modelCache = new ModelCache();
