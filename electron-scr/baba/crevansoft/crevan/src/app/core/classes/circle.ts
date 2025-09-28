import { BoundingRect, Shapes } from "./shapes";

interface CircleOptions {
    x: number;
    y: number;
    radius: number;
    fillColor: string;
    strokeColor: string;
    lineWidth: number;
}
export class Circle extends Shapes{
    constructor(circleOptions: CircleOptions) {
        super();
        Circle.boundingRect = {
            x: circleOptions.x,
            y: circleOptions.y,
            width: circleOptions.radius,
            height: circleOptions.radius
        };
        Circle.fillColor = circleOptions.fillColor;
        Circle.strokeColor = circleOptions.strokeColor;
        Circle.lineWidth = circleOptions.lineWidth;
    }

    
}
