import { Box3, Camera, Light, Object3D, OrthographicCamera, PerspectiveCamera, Vector3 } from "three";

export const HelperUtils = {
    isThreeJSSupportedFile(filename: string): boolean {
        const supportedExtensions = ['glb', 'gltf', 'fbx', 'obj', 'stl', 'ply', '3ds', 'dae', 'amf', 'wrl'];
        const ext = this.getFileExtension(filename);
        return ext !== undefined && supportedExtensions.includes(ext);
    },
    getFileExtension(filename: string): string {
        return filename.split('.').pop()?.toLowerCase() || '';
    },

    forceUpdateMatrixWorld(object: Object3D | Camera | Light): void {
        if (object instanceof PerspectiveCamera) {
            object.updateProjectionMatrix();
        }
        if (object) {
            object.updateMatrixWorld(true);
            object.traverse((child: Object3D) => {
                child.updateMatrixWorld(true);
            });
        }
    },
    fitCameraToObject(camera: PerspectiveCamera | OrthographicCamera, object: Object3D, offset: number = 1.25): void {
        const boundingBox = new Box3().setFromObject(object);
        const center = new Vector3();
        const size = new Vector3();
        boundingBox.getCenter(center);
        boundingBox.getSize(size);

        const maxDim = Math.max(size.x, size.y, size.z);

        if (camera instanceof PerspectiveCamera) {
            const fov = camera.fov * (Math.PI / 180);
            const cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * offset;
            camera.position.set(center.x, center.y, center.z + cameraZ);
            camera.near = Math.max(0.1, cameraZ - maxDim * 2);
            camera.far = cameraZ + maxDim * 2;
        } else {
            camera.position.set(center.x, center.y, center.z + maxDim * offset);
            camera.left = -maxDim * offset;
            camera.right = maxDim * offset;
            camera.top = maxDim * offset;
            camera.bottom = -maxDim * offset;
        }

        camera.lookAt(center);
        camera.updateProjectionMatrix();
    }
}