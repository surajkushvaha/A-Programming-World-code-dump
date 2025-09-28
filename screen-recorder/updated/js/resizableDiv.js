class ResizableDraggableDiv {
    constructor(parentContainer, id) {
        if (!parentContainer || !id) {
            throw new Error("parentContainer and id are required.");
        }
        this.parentContainer = parentContainer;
        this.id = id;
        this.isResizing = false;
        this.isDragging = false;
        this.resizeType = null;
        this.#init();
    }

    #init() {
        this.#addCSS();
        this.parentContainer.style.position = 'relative';
        this.#createDiv();
        this.#addEventListeners();
    }

    #addCSS() {
        const style = document.createElement('style');
        style.textContent = `
            #${this.id} {
                width: 100px;
                height: 100px;
                position: absolute;
                box-sizing: border-box;
                cursor: move;
                border: 1px solid black;
            }
            #${this.id}:hover {
                border: 2px solid red;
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
            #${this.id} .resizer.top { top: -5px; left: 50%; transform: translateX(-50%); cursor: ns-resize; }
            #${this.id} .resizer.bottom { bottom: -5px; left: 50%; transform: translateX(-50%); cursor: ns-resize; }
            #${this.id} .resizer.left { left: -5px; top: 50%; transform: translateY(-50%); cursor: ew-resize; }
            #${this.id} .resizer.right { right: -5px; top: 50%; transform: translateY(-50%); cursor: ew-resize; }
        `;
        document.head.appendChild(style);
    }

    #createDiv() {
        this.resizableDiv = document.createElement('div');
        this.resizableDiv.id = this.id;
        this.resizableDiv.classList.add("resizableDiv");

        const resizePoints = [
            'top-left', 'top-right', 'bottom-left', 'bottom-right',
            'top', 'bottom', 'left', 'right'
        ];

        resizePoints.forEach(point => {
            const resizer = document.createElement('div');
            resizer.classList.add("resizer", point);
            this.resizableDiv.appendChild(resizer);
        });

        this.parentContainer.appendChild(this.resizableDiv);
    }

    #addEventListeners() {
        this.resizableDiv.querySelectorAll(".resizer").forEach(resizer => {
            resizer.addEventListener("mousedown", this.#startResize.bind(this));
        });

        this.resizableDiv.addEventListener("mousedown", this.#startDrag.bind(this));
    }

    #startResize(e) {
        e.preventDefault();
        this.isResizing = true;
        this.resizeType = e.target.classList[1];
        this.#storeOriginalDimensions(e);

        window.addEventListener("mousemove", this.#resize.bind(this));
        window.addEventListener("mouseup", this.#stopResize.bind(this));
    }

    #startDrag(e) {
        if (this.isResizing) return;
        this.isDragging = true;
        this.#storeOriginalDimensions(e);

        window.addEventListener("mousemove", this.#drag.bind(this));
        window.addEventListener("mouseup", this.#stopDrag.bind(this));
    }

    #storeOriginalDimensions(e) {
        const rect = this.resizableDiv.getBoundingClientRect();
        this.originalWidth = rect.width;
        this.originalHeight = rect.height;
        this.originalX = rect.left;
        this.originalY = rect.top;
        this.originalMouseX = e.clientX;
        this.originalMouseY = e.clientY;
    }

    #resize(e) {
        if (!this.isResizing) return;

        requestAnimationFrame(() => {
            const parentRect = this.parentContainer.getBoundingClientRect();
            const deltaX = e.clientX - this.originalMouseX;
            const deltaY = e.clientY - this.originalMouseY;

            let newWidth = this.originalWidth;
            let newHeight = this.originalHeight;
            let newX = this.originalX;
            let newY = this.originalY;

            switch (this.resizeType) {
                case "top-left":
                    newWidth -= deltaX;
                    newHeight -= deltaY;
                    newX += deltaX;
                    newY += deltaY;
                    break;
                case "top-right":
                    newWidth += deltaX;
                    newHeight -= deltaY;
                    newY += deltaY;
                    break;
                case "bottom-left":
                    newWidth -= deltaX;
                    newHeight += deltaY;
                    newX += deltaX;
                    break;
                case "bottom-right":
                    newWidth += deltaX;
                    newHeight += deltaY;
                    break;
                case "top":
                    newHeight -= deltaY;
                    newY += deltaY;
                    break;
                case "bottom":
                    newHeight += deltaY;
                    break;
                case "left":
                    newWidth -= deltaX;
                    newX += deltaX;
                    break;
                case "right":
                    newWidth += deltaX;
                    break;
            }

            // Ensure resizing stays within parent container
            this.resizableDiv.style.width = `${Math.max(10, Math.min(newWidth, parentRect.width - newX))}px`;
            this.resizableDiv.style.height = `${Math.max(10, Math.min(newHeight, parentRect.height - newY))}px`;
            if (this.resizeType.includes("left")) this.resizableDiv.style.left = `${Math.max(newX, 0)}px`;
            if (this.resizeType.includes("top")) this.resizableDiv.style.top = `${Math.max(newY, 0)}px`;
        });
    }

    #stopResize() {
        this.isResizing = false;
        window.removeEventListener("mousemove", this.#resize.bind(this));
        window.removeEventListener("mouseup", this.#stopResize.bind(this));
    }

    #drag(e) {
        if (!this.isDragging) return;

        requestAnimationFrame(() => {
            const parentRect = this.parentContainer.getBoundingClientRect();
            let newX = this.originalX + (e.clientX - this.originalMouseX);
            let newY = this.originalY + (e.clientY - this.originalMouseY);

            newX = Math.max(0, Math.min(newX, parentRect.width - this.resizableDiv.offsetWidth));
            newY = Math.max(0, Math.min(newY, parentRect.height - this.resizableDiv.offsetHeight));

            this.resizableDiv.style.left = `${newX}px`;
            this.resizableDiv.style.top = `${newY}px`;
        });
    }

    #stopDrag() {
        this.isDragging = false;
        window.removeEventListener("mousemove", this.#drag.bind(this));
        window.removeEventListener("mouseup", this.#stopDrag.bind(this));
    }
}

// Public API
export default function createResizableDraggableDiv(parentContainer, id) {
    return new ResizableDraggableDiv(parentContainer, id).resizableDiv;
}
