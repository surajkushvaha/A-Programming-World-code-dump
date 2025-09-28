import {
    AmbientLight,
    Box3,
    DirectionalLight,
    Loader,
    Mesh,
    MeshBasicMaterial,
    Object3D,
    PerspectiveCamera,
    Scene,
    Vector3,
    WebGLRenderer
} from "three";
import {
    HelperUtils,
    logger,
    modelCache
} from "../utils";
import {
    AMFLoader,
    ColladaLoader,
    FBXLoader,
    GLTFLoader,
    OBJLoader,
    PLYLoader,
    STLLoader,
    TDSLoader,
    VRMLLoader
} from "three-stdlib";
import { SceneManager } from "./SceneManager";
import { AnimationManager } from "./AnimationManager";


export default class ModelLoader {
    private loadedModels: Object3D[] = [];
    private onModelLoadedCallbacks: ((model: Object3D) => void)[] = [];

    private sceneManager: SceneManager;
    private animationManager?: AnimationManager;

    constructor(sceneManager: SceneManager, animationManager?: AnimationManager) {
        this.sceneManager = sceneManager;
        this.animationManager = animationManager;
        logger.log('ModelLoader initialized');
    }

    public loadModel(modelPath: string): void {
        if (!modelPath) {
            logger.error("Model path is not defined");
            throw new Error("Model path is not defined");
        }

        if (!HelperUtils.isThreeJSSupportedFile(modelPath)) {
            logger.warn(`Unsupported file format: ${modelPath}`);
            return;
        }

        // Load from cache if available
        if (modelCache.has(modelPath)) {
            const cachedModel = modelCache.get(modelPath)!.clone();
            this.sceneManager.getCurrentScene().add(cachedModel);
            this.loadedModels.push(cachedModel);
            this.onModelLoadedCallbacks.forEach(cb => cb(cachedModel));
            logger.log(`Loaded model from cache: ${modelPath}`);
            return;
        }

        const loader = this.createLoader(modelPath);
        if (!loader) {
            logger.error(`No loader found for file extension: ${HelperUtils.getFileExtension(modelPath)}`);
            return;
        }

        const ext = HelperUtils.getFileExtension(modelPath);
        logger.log(`📦 Loading ${ext.toUpperCase()} model from: ${modelPath}`);

        loader.load(
            modelPath,
            (loadedModel: any) => {
                logger.log(`✅ ${ext.toUpperCase()} model loaded: ${modelPath}`);
                const object3D = this.extractObject3D(loadedModel);

                if (object3D) {
                    modelCache.set(modelPath, object3D.clone());
                    this.loadedModels.push(object3D);
                    this.sceneManager.getCurrentScene().add(object3D);
                    // HelperUtils.fitCameraToObject(this.sceneManager.getCurrentCamera(), object3D);
                    // Optional animation manager handling
                    if (this.animationManager && "animations" in loadedModel) {
                        this.animationManager.bindAnimations(loadedModel);
                    }

                    // Trigger callbacks
                    this.onModelLoadedCallbacks.forEach(cb => cb(object3D));
                } else {
                    logger.warn(`⚠️ Could not extract Object3D from model: ${modelPath}`);
                }
            },
            (xhr) => {
                const percent = ((xhr.loaded / xhr.total) * 100).toFixed(2);
                logger.log(`📈 Load progress: ${percent}%`);
            },
            (error) => {
                logger.error(`❌ Error loading ${ext.toUpperCase()} model: ${error}`);
            }
        );
    }

    private loaderMap: Record<string, () => Loader> = {
        glb: () => new GLTFLoader(),
        gltf: () => new GLTFLoader(),
        fbx: () => new FBXLoader(),
        obj: () => new OBJLoader(),
        stl: () => new STLLoader(),
        ply: () => new PLYLoader(),
        '3ds': () => new TDSLoader(),
        dae: () => new ColladaLoader(),
        amf: () => new AMFLoader(),
        wrl: () => new VRMLLoader(),
    };

    private createLoader(filename: string): Loader | null {
        const ext = HelperUtils.getFileExtension(filename);
        return this.loaderMap[ext]?.() || null;
    }

    private extractObject3D(model: any): Object3D | null {
        if (model instanceof Object3D) return model;
        if ("scene" in model && model.scene instanceof Object3D) return model.scene;
        return null;
    }

    public getLoadedModels(): Object3D[] {
        return this.loadedModels;
    }

    public getModelMeshes(): Mesh[] {
        const meshes: Mesh[] = [];
        this.loadedModels.forEach(obj =>
            obj.traverse(child => {
                if ((child as Mesh).isMesh) {
                    meshes.push(child as Mesh);
                }
            })
        );
        return meshes;
    }

    public clearModels(): void {
        const scene = this.sceneManager.getCurrentScene();
        this.loadedModels.forEach(model => {
            scene.remove(model);
            model.traverse(child => {
                if (child instanceof Mesh) {
                    child.geometry.dispose();
                    if (Array.isArray(child.material)) {
                        child.material.forEach(mat => mat.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
        });
        this.loadedModels = [];
        logger.log("Cleared all loaded models from scene");
    }

    public onModelLoaded(callback: (model: Object3D) => void): void {
        this.onModelLoadedCallbacks.push(callback);
    }

    public async generateThumbnail(modelPath: string): Promise<string> {
        const scene = new Scene();
        const camera = new PerspectiveCamera();
        const loader = this.createLoader(modelPath);

        // Add lights
        const ambientLight = new AmbientLight(0xffffff, 1.0);
        const directionalLight = new DirectionalLight(0xffffff, 1.0);
        directionalLight.position.set(10, 10, 10);
        scene.add(ambientLight);
        scene.add(directionalLight);

        if (!loader) {
            logger.error(`No loader found for file extension: ${HelperUtils.getFileExtension(modelPath)}`);
            return '';
        }

        const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: true });
        renderer.setSize(1024, 1024);
        renderer.setClearColor(0xffffff, 1); // White background

        return new Promise((resolve, reject) => {
            loader.load(
                modelPath,
                (gltf: any) => {
                    const loadedModel = gltf.scene || gltf; // Depends on loader
                    scene.add(loadedModel);
                    HelperUtils.fitCameraToObject(camera, loadedModel);
                    scene.updateMatrixWorld(true);

                    setTimeout(() => {
                        renderer.render(scene, camera);
                        const dataUrl = renderer.domElement.toDataURL('image/png');
                        resolve(dataUrl);

                    }, 100);
                },
                undefined,
                (error) => {
                    logger.error('Error loading model:', error);
                    reject('');
                }
            );
        });
    }


}

