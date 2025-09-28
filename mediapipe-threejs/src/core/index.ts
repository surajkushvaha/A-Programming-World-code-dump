import { exp } from './../../node_modules/@types/three/src/Three.TSL.d';
import { WebGLRenderer } from 'three';
import { MotionCaptureXPro } from './MotionCaptureXPro';
import { logger } from '../utils';
export class Instance {
    public motionCaptureXPro: MotionCaptureXPro;
    public renderer = new WebGLRenderer();

    constructor(public mountedOn: HTMLElement) {
        this.motionCaptureXPro = new MotionCaptureXPro(this.renderer);
        console.log("Instance created", this.motionCaptureXPro);
        this.init();
    }

    public init() {
        this.mountTo(this.mountedOn);
    }

    public mountTo(container: HTMLElement) {
        container.appendChild(this.getDomElement());
    }

    public getDomElement(): HTMLCanvasElement {
        return this.renderer.domElement;
    }
}

