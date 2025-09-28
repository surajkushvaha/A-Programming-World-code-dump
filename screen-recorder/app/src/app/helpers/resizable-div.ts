class ResizableDraggableDiv {
  private parentContainer: HTMLElement;
  private id: string;
  public resizableDiv!: HTMLDivElement;
  private isResizing: boolean;
  private isDragging: boolean;
  private resizeType: string | null;
  private originalWidth!: number;
  private originalHeight!: number;
  private originalX!: number;
  private originalY!: number;
  private originalMouseX!: number;
  private originalMouseY!: number;

  constructor(parentContainer: HTMLElement, id: string) {
    if (!parentContainer || !id) {
      throw new Error('parentContainer and id are required.');
    }
    this.parentContainer = parentContainer;
    this.id = id;
    this.isResizing = false;
    this.isDragging = false;
    this.resizeType = null;
    this.init();
  }

  private init(): void {
    this.addCSS();
    this.createDiv();
    this.addEventListeners();
  }

  private addCSS(): void {
    const style = document.createElement('style');
    style.textContent = `
      #${this.id} {
        width: 100px;
        height: 100px;
        position: absolute;
        box-sizing: border-box;
        cursor: move;
        border: 1px solid red;
      }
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
    `;
    document.head.appendChild(style);
  }

  private createDiv(): void {
    this.resizableDiv = document.createElement('div');
    this.resizableDiv.id = this.id;
    this.resizableDiv.classList.add('resizableDiv');

    ['top-left', 'top-right', 'bottom-left', 'bottom-right'].forEach(
      (point) => {
        const resizer = document.createElement('div');
        resizer.classList.add('resizer', point);
        this.resizableDiv.appendChild(resizer);
      }
    );

    this.parentContainer.appendChild(this.resizableDiv);
  }

  private addEventListeners(): void {
    this.resizableDiv.querySelectorAll('.resizer').forEach((resizer:any) => {
      resizer.addEventListener('mousedown', this.startResize.bind(this));
    });
    this.resizableDiv.addEventListener('mousedown', this.startDrag.bind(this));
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
    const rect = this.resizableDiv.getBoundingClientRect();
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

      // Ensure the div stays within the bounds of the parent container
      const newWidth = this.originalWidth + deltaX;
      const newHeight = this.originalHeight + deltaY;

      if (newWidth > 0 && newHeight > 0) {
        this.resizableDiv.style.width = `${newWidth}px`;
        this.resizableDiv.style.height = `${newHeight}px`;
      }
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
      const deltaX = e.clientX - this.originalMouseX;
      const deltaY = e.clientY - this.originalMouseY;

      // Calculate new position within parent container bounds
      const newX = this.originalX + deltaX;
      const newY = this.originalY + deltaY;

      const parentRect = this.parentContainer.getBoundingClientRect();
      const divRect = this.resizableDiv.getBoundingClientRect();

      // Ensure the div stays within the bounds of the parent container
      if (newX >= parentRect.left && newX + divRect.width <= parentRect.right) {
        this.resizableDiv.style.left = `${newX - parentRect.left}px`;
      }
      if (
        newY >= parentRect.top &&
        newY + divRect.height <= parentRect.bottom
      ) {
        this.resizableDiv.style.top = `${newY - parentRect.top}px`;
      }
    });
  }

  private stopDrag(): void {
    this.isDragging = false;
    window.removeEventListener('mousemove', this.drag.bind(this));
    window.removeEventListener('mouseup', this.stopDrag.bind(this));
  }
}

export default function createResizableDraggableDiv(
  parentContainer: HTMLElement,
  id: string
): HTMLDivElement {
  return new ResizableDraggableDiv(parentContainer, id).resizableDiv;
}
