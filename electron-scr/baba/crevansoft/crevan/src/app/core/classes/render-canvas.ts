interface CanvasOption {
    canvasSize: CanvasSizeEnum;
    backgroundColor: string;
}
export enum CanvasSizeEnum {
    Portrait = 'Portrait',
    Landscape = 'Landscape',
    Square = 'Square',
    TallPortrait = 'TallPortrait',
    WideLandscape = 'WideLandscape'
}
const CanvasSize = {
    Portrait: {
        label: 'Portrait',
        size: '4:5',
        width: 1080,
        height: 1350
    },
    Landscape: {
        label: 'Landscape',
        size: '5:4',
        width: 1350,
        height: 1080
    },
    Square: {
        label: 'Square',
        size: '1:1',
        width: 1080,
        height: 1080
    },
    TallPortrait: {
        label: 'Tall Portrait',
        size: '9:16',
        width: 1080,
        height: 1920
    },
    WideLandscape: {
        label: 'Wide Landscape',
        size: '16:9',
        width: 1920,
        height: 1080
    }
} as const;

export class RenderCanvas {
    private canvas: HTMLCanvasElement = document.createElement('canvas');
    private context: CanvasRenderingContext2D | null = this.canvas.getContext('2d');
    private dpr = window.devicePixelRatio || 1;
    private id: string;
    private originalWidth!: number;
    private originalHeight!: number;
    private viewer: HTMLDivElement;
    constructor(viewer: HTMLDivElement, options: CanvasOption) {
        this.viewer = viewer;
        this.canvas.id = Date.now().toString();
        this.id = this.canvas.id;
        this.setCanvasSize(options.canvasSize);
        this.canvas.style.backgroundColor = options.backgroundColor;
        this.viewer.appendChild(this.canvas);
        this.initializeEventListeners();
        this.adjustCanvasAspectRatio();
    }

    private initializeEventListeners() {
        window.addEventListener('resize', this.adjustCanvasAspectRatio.bind(this));
    }

    private setCanvasSize(canvasSize: CanvasSizeEnum) {
        const { width, height } = CanvasSize[canvasSize];
        this.originalWidth = width;
        this.originalHeight = height;
        this.canvas.width = width * this.dpr;
        this.canvas.height = height * this.dpr;
        this.context?.scale(this.dpr, this.dpr);
    }

    private adjustCanvasAspectRatio() {
        const aspectRatio = this.originalWidth / this.originalHeight;
        const containerWidth = this.viewer?.offsetWidth || window.innerWidth;
        const containerHeight = this.viewer?.offsetHeight || window.innerHeight;

        let newWidth = containerWidth;
        let newHeight = containerHeight;
        if (containerWidth / containerHeight > aspectRatio) {
            newWidth = containerHeight * aspectRatio;
        } else {
            newHeight = containerWidth / aspectRatio;
        }
        this.canvas.style.width = `${newWidth}px`;
        this.canvas.style.height = `${newHeight}px`;

        this.canvas.style.width = `${newWidth}px`;
        this.canvas.style.height = `${newHeight}px`;
    }

    getCanvas() {
        return this.canvas;
    }

    getCanvasOptions() {
        return CanvasSize;
    }
}
