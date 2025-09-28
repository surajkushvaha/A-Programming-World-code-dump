import { Shapes } from "./shapes";

interface RectangeOptions {
    x: number;
    y: number;
    width: number;
    height: number;
    fillColor: string;
    strokeColor: string;
    lineWidth: number;
}
export class Rectangle extends Shapes {
    constructor(rectangleOptions: RectangeOptions) {
        super();
        Rectangle.boundingRect = {
            x: rectangleOptions.x,
            y: rectangleOptions.y,
            width: rectangleOptions.width,
            height: rectangleOptions.height
        };
        Rectangle.fillColor = rectangleOptions.fillColor;
        Rectangle.strokeColor = rectangleOptions.strokeColor;
        Rectangle.lineWidth = rectangleOptions.lineWidth;
    }
}
