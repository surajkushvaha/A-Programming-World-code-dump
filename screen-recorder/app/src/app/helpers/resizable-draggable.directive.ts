import {
  Directive,
  ElementRef,
  Renderer2,
  HostListener,
  OnInit,
  Input,
} from '@angular/core';

@Directive({
  selector: '[appResizableDraggable]',
})
export class ResizableDraggableDirective implements OnInit {
  @Input() id: string = 'resizableDiv';

  private isResizing: boolean = false;
  private isDragging: boolean = false;
  private resizeType: string | null = null;
  private originalWidth!: number;
  private originalHeight!: number;
  private originalX!: number;
  private originalY!: number;
  private originalMouseX!: number;
  private originalMouseY!: number;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit(): void {
    this.initialize();
  }

  private initialize(): void {
    this.addCSS();
    this.createResizers();
    this.addEventListeners();
  }

  private addCSS(): void {
    const style = this.renderer.createElement('style');
    style.textContent = `
      #${this.id} {
        width: 100px;
        height: 100px;
        position: absolute;
        box-sizing: border-box;
        cursor: move;
        border: 1px solid red;
      }
      #${this.id}:hover { border: 2px solid red; }
        #${this.id}:hover .resizer {
                background-color: red;
                width: 10px;
                height: 10px;
                position: absolute;
                border-radius: 50%;
                z-index: 1;
            }
            #${this.id} .resizer.top-left { top: -5px; left: -5px; cursor: nwse-resize; }
            #${this.id} .resizer.top-right { top: -5px; right: -5px; cursor: nesw-resize; }
            #${this.id} .resizer.bottom-left { bottom: -5px; left: -5px; cursor: nesw-resize; }
            #${this.id} .resizer.bottom-right { bottom: -5px; right: -5px; cursor: nwse-resize; }
            #${this.id} .resizer.top { top: -5px; left: 50%; transform: translateX(-50%); cursor: ns-resize; }
            #${this.id} .resizer.bottom { bottom: -5px; left: 50%; transform: translateX(-50%); cursor: ns-resize; }
            #${this.id} .resizer.left { left: -5px; top: 50%; transform: translateY(-50%); cursor: ew-resize; }
            #${this.id} .resizer.right { right: -5px; top: 50%; transform: translateY(-50%); cursor: ew-resize; }
        `;
    this.renderer.appendChild(document.head, style);
  }

  private createResizers(): void {
    const resizePoints = [
      'top-left',
      'top-right',
      'bottom-left',
      'bottom-right',
      'top',
      'bottom',
      'left',
      'right',
    ];

    resizePoints.forEach((point) => {
      const resizer = this.renderer.createElement('div');
      this.renderer.addClass(resizer, 'resizer');
      this.renderer.addClass(resizer, point);
      this.renderer.appendChild(this.el.nativeElement, resizer);
    });
  }

  private addEventListeners(): void {
    const resizers = this.el.nativeElement.querySelectorAll('.resizer');
    resizers.forEach((resizer: HTMLElement) => {
      this.renderer.listen(resizer, 'mousedown', (e: MouseEvent) =>
        this.startResize(e)
      );
    });
    this.renderer.listen(this.el.nativeElement, 'mousedown', (e: MouseEvent) =>
      this.startDrag(e)
    );
  }

  private startResize(e: MouseEvent): void {
    e.preventDefault();
    this.isResizing = true;
    this.resizeType = (e.target as HTMLElement).classList[1];
    this.storeOriginalDimensions(e);

    window.addEventListener('mousemove', this.resize.bind(this));
    window.addEventListener('mouseup', this.stopResize.bind(this));
  }

  private startDrag(e: MouseEvent): void {
    if (this.isResizing) return;
    this.isDragging = true;
    this.storeOriginalDimensions(e);

    window.addEventListener('mousemove', this.drag.bind(this));
    window.addEventListener('mouseup', this.stopDrag.bind(this));
  }

  private storeOriginalDimensions(e: MouseEvent): void {
    const rect = this.el.nativeElement.getBoundingClientRect();
    this.originalWidth = rect.width;
    this.originalHeight = rect.height;
    this.originalX = rect.left;
    this.originalY = rect.top;
    this.originalMouseX = e.clientX;
    this.originalMouseY = e.clientY;
  }

  private resize(e: MouseEvent): void {
    if (!this.isResizing) return;

    requestAnimationFrame(() => {
      const deltaX = e.clientX - this.originalMouseX;
      const deltaY = e.clientY - this.originalMouseY;

      let newWidth = this.originalWidth;
      let newHeight = this.originalHeight;
      let newX = this.originalX;
      let newY = this.originalY;

      switch (this.resizeType) {
        case 'top-left':
          newWidth -= deltaX;
          newHeight -= deltaY;
          newX += deltaX;
          newY += deltaY;
          break;
        case 'top-right':
          newWidth += deltaX;
          newHeight -= deltaY;
          newY += deltaY;
          break;
        case 'bottom-left':
          newWidth -= deltaX;
          newHeight += deltaY;
          newX += deltaX;
          break;
        case 'bottom-right':
          newWidth += deltaX;
          newHeight += deltaY;
          break;
        case 'top':
          newHeight -= deltaY;
          newY += deltaY;
          break;
        case 'bottom':
          newHeight += deltaY;
          break;
        case 'left':
          newWidth -= deltaX;
          newX += deltaX;
          break;
        case 'right':
          newWidth += deltaX;
          break;
      }

      this.renderer.setStyle(
        this.el.nativeElement,
        'width',
        `${Math.max(10, newWidth)}px`
      );
      this.renderer.setStyle(
        this.el.nativeElement,
        'height',
        `${Math.max(10, newHeight)}px`
      );
      if (this.resizeType?.includes('left'))
        this.renderer.setStyle(
          this.el.nativeElement,
          'left',
          `${Math.max(newX, 0)}px`
        );
      if (this.resizeType?.includes('top'))
        this.renderer.setStyle(
          this.el.nativeElement,
          'top',
          `${Math.max(newY, 0)}px`
        );
    });
  }

  private stopResize(): void {
    this.isResizing = false;
    window.removeEventListener('mousemove', this.resize.bind(this));
    window.removeEventListener('mouseup', this.stopResize.bind(this));
  }

  private drag(e: MouseEvent): void {
    if (!this.isDragging) return;

    requestAnimationFrame(() => {
      const parentRect =
        this.el.nativeElement.parentElement.getBoundingClientRect();
      let newX = this.originalX + (e.clientX - this.originalMouseX);
      let newY = this.originalY + (e.clientY - this.originalMouseY);

      newX = Math.max(
        0,
        Math.min(newX, parentRect.width - this.el.nativeElement.offsetWidth)
      );
      newY = Math.max(
        0,
        Math.min(newY, parentRect.height - this.el.nativeElement.offsetHeight)
      );

      this.renderer.setStyle(this.el.nativeElement, 'left', `${newX}px`);
      this.renderer.setStyle(this.el.nativeElement, 'top', `${newY}px`);
    });
  }

  private stopDrag(): void {
    this.isDragging = false;
    window.removeEventListener('mousemove', this.drag.bind(this));
    window.removeEventListener('mouseup', this.stopDrag.bind(this));
  }
}
