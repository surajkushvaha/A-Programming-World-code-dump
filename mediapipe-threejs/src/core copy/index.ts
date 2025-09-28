import { exp } from './../../node_modules/@types/three/src/Three.TSL.d';
import { WebGLRenderer } from 'three';
import { MotionCaptureXPro } from './MotionCaptureXPro';
import { logger } from '../utils';
export class Instance {
    motionCaptureXPro: MotionCaptureXPro;
    
    constructor(public mountedOn: HTMLElement) {
        const renderer = new WebGLRenderer();
        this.motionCaptureXPro = new MotionCaptureXPro(renderer);
        console.log("Instance created", this.motionCaptureXPro);
        this.init();
    }

    public init() {
        this.mountTo(this.mountedOn);
        this.animate();
    }

    public animate() {
        requestAnimationFrame(this.animate.bind(this));
        this.motionCaptureXPro.update(0.1);
        this.motionCaptureXPro.render();
    }
    public mountTo(container: HTMLElement) {
        container.appendChild(this.getDomElement());
    }

    public getDomElement(): HTMLCanvasElement {
        return this.motionCaptureXPro.renderer.domElement;
    }
}

