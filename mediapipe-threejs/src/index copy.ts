// import { AMFLoader, ColladaLoader, FBXLoader, OBJLoader, PLYLoader, STLLoader, TDSLoader, VRMLLoader, GLTFLoader, GLTF, Collada } from 'three-stdlib';
// import { AmbientLight, AnimationMixer, Box3, BufferGeometry, Clock, Color, ColorRepresentation, DirectionalLight, Euler, Group, Loader, Mesh, NormalBufferAttributes, Object3D, Object3DEventMap, OrthographicCamera, PerspectiveCamera, PointLight, Scene, SpotLight, Vector3, WebGLRenderer } from "three";
// interface CameraConfig {
//     fov: number;
//     aspect: number;
//     near: number;
//     far: number;
//     zoom: number;
//     upX: number;
//     upY: number;
//     upZ: number;
//     posX: number;
//     posY: number;
//     posZ: number;
//     rotX: number;
//     rotY: number;
//     rotZ: number;
//     left: number;
//     right: number;
//     top: number;
//     bottom: number;
// }

// interface CameraKind {
//     type: 'Perspective' | 'Orthographic';
// }

// interface LightOption {
//     color: string;
//     intensity: number;
//     posX: number;
//     posY: number;
//     posZ: number;
//     castShadow: boolean;
// }
// export class MotionCaptureXPro {
//     private camera: (PerspectiveCamera | OrthographicCamera)[] = [];
//     private light: (DirectionalLight | AmbientLight | PointLight | SpotLight)[] = [];
//     private scenes: Scene[] = [];
//     private activeSceneIndex = 0;
//     public renderer!: WebGLRenderer;
//     private modelpath: string = '';
//     private clock = new Clock();
//     private model: Object3D[] = [];
//     private config: { width: number, height: number } = { width: 800, height: 600 };
//     public currentCameraIndex = 0;
//     public selectedLightIndex = 0;
//     public isAnimating = true;
//     private cameraOption: CameraConfig = {
//         fov: 75,
//         aspect: 1.77,
//         near: 0.1,
//         far: 1000,
//         zoom: 1,
//         upX: 0,
//         upY: 1,
//         upZ: 0,
//         posX: 0,
//         posY: 0,
//         posZ: 5,
//         rotX: 0,
//         rotY: 0,
//         rotZ: 0,
//         left: 0,
//         right: 0,
//         top: 0,
//         bottom: 0
//     }

//     private lightOption: LightOption = {
//         color: '#ffffff',
//         intensity: 1,
//         posX: 5,
//         posY: 5,
//         posZ: 5,
//         castShadow: true
//     }
//     constructor(modelpath: string, config: { width: number, height: number }) {
//         this.init(modelpath, config);
//     }

//     init(modelpath: string, config: { width: number, height: number }) {
//         this.verifyValidity(modelpath, config);
//         // Initialization code here
//         this.initRenderer(this.config.width, this.config.height);
//         this.addScene();
//         console.log("MotionCaptureXPro initialized");
//         modelpath && this.loadModel();
//         this.startAnimate();
//     }

//     private verifyValidity(modelpath: string, config: { width: number, height: number }) {
//         if (modelpath)
//             this.modelpath = modelpath;
//         if (config && config.width && config.height) {
//             if (config.width <= 0 || config.height <= 0) {
//                 throw new Error("Width and height must be greater than 0");
//             }
//             this.config = config;
//         }
//     }

//     public startAnimate = () => {
//         requestAnimationFrame(this.startAnimate);
//         const delta = this.clock.getDelta();
//         if (this.isAnimating) {
//             this.updateMixers(delta);
//         }
//         this.renderer.render(this.scenes[this.activeSceneIndex], this.camera[this.currentCameraIndex]);
//     };

//     private initRenderer(width: number, height: number) {
//         this.renderer = new WebGLRenderer({ antialias: true });
//         this.renderer.setSize(width, height);
//         this.renderer.setPixelRatio(window.devicePixelRatio);
//     }

//     public updateCamera(CameraOption: CameraConfig, cameraIndex: number) {
//         if (cameraIndex < 0 || cameraIndex >= this.camera.length) return;
//         if (!this.camera[cameraIndex]) return;
//         const { fov, aspect, near, far, posX, posY, posZ, rotX, rotY, rotZ, upX, upY, upZ, zoom, bottom, top, left, right } = CameraOption;
//         if (this.camera[cameraIndex] instanceof OrthographicCamera) {
//             this.camera[cameraIndex].left = left;
//             this.camera[cameraIndex].right = right;
//             this.camera[cameraIndex].top = top;
//             this.camera[cameraIndex].bottom = bottom;
//         } else {
//             this.camera[cameraIndex].fov = fov;
//             this.camera[cameraIndex].aspect = aspect;
//         }
//         this.camera[cameraIndex].near = near;
//         this.camera[cameraIndex].far = far;
//         this.setupCameraProps(this.camera[cameraIndex], CameraOption);
//         this.camera[cameraIndex].updateWorldMatrix(true, true);
//     }

//     public updateLight(lightOption: LightOption, lightIndex: number) {
//         if (!this.light[lightIndex]) return;
//         const { color, intensity, posX, posY, posZ, castShadow } = lightOption;
//         this.light[lightIndex].castShadow = castShadow;
//         this.light[lightIndex].intensity = intensity;
//         this.light[lightIndex].color.set(color);
//         this.light[lightIndex].position.set(posX, posY, posZ);
//         this.light[lightIndex].updateWorldMatrix(true, true);
//     }


//     private loadModel() {
//         if (!this.modelpath) throw new Error("Model path is not defined");
//         const modelPath = this.modelpath;
//         if (this.isSupportedFile(modelPath)) {
//             const loader = this.createLoader(modelPath);
//             const ext = this.getFileExtension(modelPath);
//             console.log(`📦 Loading ${ext.toUpperCase()} file from:`, modelPath);
//             loader && loader.load(
//                 modelPath,
//                 (model) => {
//                     console.log(`✅ ${ext.toUpperCase()} model loaded`, model);

//                     const object3D = this.extractObject3D(model);

//                     if (object3D) {
//                         this.playAnimationsFromObject(object3D);
//                         this.model.push(object3D);
//                         this.scenes[this.activeSceneIndex].add(object3D);
//                         this.fitCameraToObject(this.camera[this.currentCameraIndex], object3D);
//                         this.onModelLoadedCallbacks.forEach(cb => cb(object3D));
//                     } else {
//                         console.warn("⚠️ Could not extract Object3D from model:", model);
//                     }
//                 },
//                 (xhr) => {
//                     console.log(`📈 Load progress: ${((xhr.loaded / xhr.total) * 100).toFixed(2)}%`);
//                 },
//                 (error) => {
//                     console.error(`❌ Error loading ${ext.toUpperCase()}:`, error);
//                 }
//             );
//         }
//     }

//     public getModelMeshes(): Mesh[] {
//         const meshes: Mesh[] = [];
//         this.model.forEach(obj => obj.traverse(child => {
//             if ((child as Mesh).isMesh) meshes.push(child as Mesh);
//         }));
//         return meshes;
//     }

//     private playAnimationsFromObject(obj: any) {
//         let animations = obj.animations;
//         let root: Object3D | null = null;

//         if ('scene' in obj) root = obj.scene;
//         else if (obj instanceof Object3D) root = obj;

//         if (root && animations?.length > 0) {
//             const mixer = new AnimationMixer(root);
//             animations.forEach((clip: any) => mixer.clipAction(clip).play());
//             this.mixers.push(mixer);
//         }
//     }
//     private addScene(backgroundColor: Color = new Color(0x000000)) {
//         const scene = new Scene();
//         scene.background = backgroundColor;

//         this.scenes.push(scene);
//         this.activeSceneIndex = this.scenes.length - 1;

//         this.addCamera({ type: 'Perspective' });
//         this.addLight('Directional');
//         this.updateCamera(this.cameraOption, this.currentCameraIndex);
//         this.updateLight(this.lightOption, this.selectedLightIndex);

//         this.renderer.setClearColor(backgroundColor, 1);
//         this.renderer.shadowMap.enabled = true;
//     }

//     public updateSceneBackground(color: ColorRepresentation) {
//         this.scenes[this.activeSceneIndex].background = new Color(color);
//         this.renderer.setClearColor(color, 1);
//     }

//     private fitCameraToObject(camera: PerspectiveCamera | OrthographicCamera, object: Object3D, offset = 1.25) {
//         const boundingBox = new Box3().setFromObject(object);

//         const center = new Vector3();
//         const size = new Vector3();
//         boundingBox.getCenter(center);
//         boundingBox.getSize(size);

//         // Fit distance using the largest dimension
//         const maxDim = Math.max(size.x, size.y, size.z);
//         if (camera instanceof PerspectiveCamera) {
//             const fov = camera.fov * (Math.PI / 180);
//             let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * offset;
//             camera.position.set(center.x, center.y, center.z + cameraZ);
//             // Optional: set near/far dynamically
//             const minZ = boundingBox.min.z;
//             const maxZ = boundingBox.max.z;
//             camera.near = Math.max(0.1, cameraZ - maxDim * 2);
//             camera.far = cameraZ + maxDim * 2;
//         } else {
//             camera.position.set(center.x, center.y, center.z);
//             camera.position.z += maxDim * offset;
//             camera.left = -maxDim * offset;
//             camera.right = maxDim * offset;
//             camera.top = maxDim * offset;
//             camera.bottom = -maxDim * offset;
//         }


//         camera.lookAt(center);
//         camera.updateProjectionMatrix();
//     }

//     private setupCameraProps(cam: PerspectiveCamera | OrthographicCamera, config: CameraConfig) {
//         cam.position.set(config.posX, config.posY, config.posZ);
//         cam.rotation.set(config.rotX, config.rotY, config.rotZ);
//         cam.zoom = config.zoom;
//         cam.up.set(config.upX, config.upY, config.upZ);
//         cam.updateProjectionMatrix();
//     }

//     public addCamera(type: CameraKind) {
//         let cam: PerspectiveCamera | OrthographicCamera;
//         if (type.type === 'Orthographic') {
//             cam = new OrthographicCamera(this.cameraOption.left, this.cameraOption.right, this.cameraOption.top, this.cameraOption.bottom, this.cameraOption.near, this.cameraOption.far);
//         } else {
//             cam = new PerspectiveCamera(this.cameraOption.fov, this.cameraOption.aspect, this.cameraOption.near, this.cameraOption.far);
//         }
//         this.setupCameraProps(cam, this.cameraOption);
//         this.camera.push(cam);
//         this.scenes[this.activeSceneIndex].add(cam);
//     }

//     public addLight(type: 'Directional' | 'Ambient' | 'Point' | 'Spot') {
//         let newLight;
//         switch (type) {
//             case 'Directional':
//                 newLight = new DirectionalLight(this.lightOption.color, this.lightOption.intensity);
//                 break;
//             case 'Ambient':
//                 newLight = new AmbientLight(this.lightOption.color, this.lightOption.intensity);
//                 break;
//             case 'Point':
//                 newLight = new PointLight(this.lightOption.color, this.lightOption.intensity);
//                 break;
//             case 'Spot':
//                 newLight = new SpotLight(this.lightOption.color, this.lightOption.intensity);
//                 break;
//         }
//         newLight.castShadow = this.lightOption.castShadow;
//         newLight.position.set(this.lightOption.posX, this.lightOption.posY, this.lightOption.posZ);
//         this.light.push(newLight);
//         this.scenes[this.activeSceneIndex].add(newLight);
//     }
//     public getDomElement(): HTMLCanvasElement {
//         return this.renderer.domElement;
//     }

//     public removeCamera(index: number) {
//         this.scenes[this.activeSceneIndex].remove(this.camera[index]);
//         this.camera.splice(index, 1);
//         this.scenes[this.activeSceneIndex].updateMatrixWorld(true);
//     }

//     public removeLight(index: number) {
//         this.scenes[this.activeSceneIndex].remove(this.light[index]);
//         this.light.splice(index, 1);
//         this.scenes[this.activeSceneIndex].updateMatrixWorld(true);
//     }

//     public isSupportedFile(filename: string): boolean {
//         const supportedExtensions = ['glb', 'gltf', 'fbx', 'obj', 'stl', 'ply', '3ds', 'dae', 'amf', 'wrl'];
//         const ext = this.getFileExtension(filename);
//         return ext !== undefined && supportedExtensions.includes(ext);
//     }

//     public getFileExtension(filename: string): string {
//         return filename.split('.').pop()?.toLowerCase() || '';
//     }
//     private loaderMap: { [ext: string]: () => Loader } = {
//         glb: () => new GLTFLoader(),
//         gltf: () => new GLTFLoader(),
//         fbx: () => new FBXLoader(),
//         obj: () => new OBJLoader(),
//         stl: () => new STLLoader(),
//         ply: () => new PLYLoader(),
//         '3ds': () => new TDSLoader(),
//         dae: () => new ColladaLoader(),
//         amf: () => new AMFLoader(),
//         wrl: () => new VRMLLoader(),
//     };

//     public createLoader(filename: string): Loader | null {
//         const ext = this.getFileExtension(filename);
//         return this.loaderMap[ext]?.() || null;
//     }

//     public switchCamera(index: number) {
//         if (index < 0 || index >= this.camera.length) return;
//         this.currentCameraIndex = index;
//     }

//     public toggleLightVisibility(index: number) {
//         if (this.light[index]) {
//             this.light[index].visible = !this.light[index].visible;
//         }
//     }

//     public getAvailableLights() {
//         return this.light;
//     }

//     public getAvailableCameras() {
//         return this.camera;
//     }

//     public getCurrentActiveCamera() {
//         return this.camera[this.currentCameraIndex];
//     }

//     public getCurrentActiveLights() {
//         return this.light.filter(light => light.visible);
//     }

//     public disableAllLights() {
//         this.light.forEach(light => light.visible = false);
//     }

//     public enableAllLights() {
//         this.light.forEach(light => light.visible = true);
//     }
//     public getCurrentScene(): Scene {
//         return this.scenes[this.activeSceneIndex];
//     }

//     public extractObject3D(model: any): Object3D | null {
//         if (model instanceof Object3D) return model;
//         if ('scene' in model && model.scene instanceof Object3D) return model.scene;
//         return null;
//     }

//     public mountTo(container: HTMLElement) {
//         container.appendChild(this.getDomElement());
//     }

//     public switchScene(index: number) {
//         if (index >= 0 && index < this.scenes.length) {
//             this.activeSceneIndex = index;
//         }
//     }

//     private onModelLoadedCallbacks: ((model: Object3D) => void)[] = [];

//     public onModelLoaded(callback: (model: Object3D) => void) {
//         this.onModelLoadedCallbacks.push(callback);
//     }

//     public getLoadedModels(): Object3D[] {
//         return this.model;
//     }

//     public clearModels() {
//         this.model.forEach(obj => this.scenes[this.activeSceneIndex].remove(obj));
//         this.model = [];
//     }

//     public resize(width: number, height: number) {
//         this.config.width = width;
//         this.config.height = height;
//         this.renderer.setSize(width, height);
//         const cam = this.camera[this.currentCameraIndex];
//         if (cam instanceof PerspectiveCamera) {
//             cam.aspect = width / height;
//         }

//         cam.updateProjectionMatrix();
//     }
//     private mixers: AnimationMixer[] = [];

//     public updateMixers(deltaTime: number) {
//         this.mixers.forEach(mixer => mixer.update(deltaTime));
//     }

//     public dispose() {
//         this.clearModels();
//         this.renderer.dispose();
//         this.mixers = [];
//         this.camera = [];
//         this.light = [];
//         this.scenes = [];
//         this.onModelLoadedCallbacks = [];
//     }

// }

