class ResizableDraggableDiv {
    constructor(parentContainer, id) {
        this.parentContainer = parentContainer;
        this.id = id;
        this.isResizing = false;
        this.isDragging = false;
        this.resizeType = null;
        this.#init();
    }

    #init() { // Private method
        this.#addCSS();
        this.parentContainer.style.position = 'relative';
        this.#createDiv();
        this.#addEventListeners();
    }

    #addCSS() { // Private method
        const style = document.createElement('style');
        style.innerHTML = `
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

        /* Resizer Positions */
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

    #createDiv() { // Private method
        this.resizableDiv = document.createElement('div');
        this.resizableDiv.setAttribute("id", this.id);
        this.resizableDiv.classList.add("resizableDiv");
        let resizePoints = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'top', 'bottom', 'left', 'right'];
        resizePoints.forEach((point) => {
            const resizer = document.createElement('div');
            resizer.classList.add("resizer", point);
            this.resizableDiv.appendChild(resizer);
        });
        this.parentContainer.appendChild(this.resizableDiv);
    }

    #addEventListeners() { // Private method
        const resizers = this.resizableDiv.querySelectorAll(".resizer");

        resizers.forEach((resizer) => {
            resizer.addEventListener("mousedown", (e) => this.#startResize(e));
        });

        this.resizableDiv.addEventListener("mousedown", (e) => this.#startDrag(e));
    }

    #startResize(e) { // Private method
        e.preventDefault();
        this.isResizing = true;
        this.resizeType = e.target.classList[1];
        this.#storeOriginalDimensions(e);
        window.addEventListener("mousemove", (e) => this.#resize(e));
        window.addEventListener("mouseup", () => this.#stopResize());
    }

    #startDrag(e) { // Private method
        if (this.isResizing) return;
        this.isDragging = true;
        this.#storeOriginalDimensions(e);
        window.addEventListener("mousemove", (e) => this.#drag(e));
        window.addEventListener("mouseup", () => this.#stopDrag());
    }

    #storeOriginalDimensions(e) { // Private method
        this.originalWidth = this.resizableDiv.offsetWidth;
        this.originalHeight = this.resizableDiv.offsetHeight;
        this.originalX = this.resizableDiv.offsetLeft;
        this.originalY = this.resizableDiv.offsetTop;
        this.originalMouseX = e.clientX;
        this.originalMouseY = e.clientY;
    }

    #resize(e) { // Private method
        if (!this.isResizing) return;

        requestAnimationFrame(() => {
            const parentRect = this.parentContainer.getBoundingClientRect();
            let newWidth = this.originalWidth;
            let newHeight = this.originalHeight;
            let newX = this.originalX;
            let newY = this.originalY;

            switch (this.resizeType) {
                case "top-left":
                    newWidth = this.originalWidth - (e.clientX - this.originalMouseX);
                    newHeight = this.originalHeight - (e.clientY - this.originalMouseY);
                    newX = this.originalX + (e.clientX - this.originalMouseX);
                    newY = this.originalY + (e.clientY - this.originalMouseY);
                    break;
                case "top-right":
                    newWidth = this.originalWidth + (e.clientX - this.originalMouseX);
                    newHeight = this.originalHeight - (e.clientY - this.originalMouseY);
                    newY = this.originalY + (e.clientY - this.originalMouseY);
                    break;
                case "bottom-left":
                    newWidth = this.originalWidth - (e.clientX - this.originalMouseX);
                    newHeight = this.originalHeight + (e.clientY - this.originalMouseY);
                    newX = this.originalX + (e.clientX - this.originalMouseX);
                    break;
                case "bottom-right":
                    newWidth = this.originalWidth + (e.clientX - this.originalMouseX);
                    newHeight = this.originalHeight + (e.clientY - this.originalMouseY);
                    break;
                case "top":
                    newHeight = this.originalHeight - (e.clientY - this.originalMouseY);
                    newY = this.originalY + (e.clientY - this.originalMouseY);
                    break;
                case "bottom":
                    newHeight = this.originalHeight + (e.clientY - this.originalMouseY);
                    break;
                case "left":
                    newWidth = this.originalWidth - (e.clientX - this.originalMouseX);
                    newX = this.originalX + (e.clientX - this.originalMouseX);
                    break;
                case "right":
                    newWidth = this.originalWidth + (e.clientX - this.originalMouseX);
                    break;
            }

            // Ensure resizing stays within parent container
            if (newWidth > 10 && newX >= 0 && newX + newWidth <= parentRect.width) {
                this.resizableDiv.style.width = `${newWidth}px`;
                if (this.resizeType.includes("left")) this.resizableDiv.style.left = `${newX}px`;
            }
            if (newHeight > 10 && newY >= 0 && newY + newHeight <= parentRect.height) {
                this.resizableDiv.style.height = `${newHeight}px`;
                if (this.resizeType.includes("top")) this.resizableDiv.style.top = `${newY}px`;
            }
        });
    }

    #stopResize() { // Private method
        this.isResizing = false;
        window.removeEventListener("mousemove", this.#resize);
        window.removeEventListener("mouseup", this.#stopResize);
    }

    #drag(e) { // Private method
        if (!this.isDragging) return;

        requestAnimationFrame(() => {
            const parentRect = this.parentContainer.getBoundingClientRect();
            let newX = this.originalX + (e.clientX - this.originalMouseX);
            let newY = this.originalY + (e.clientY - this.originalMouseY);

            if (newX >= 0 && newX + this.resizableDiv.offsetWidth <= parentRect.width) {
                this.resizableDiv.style.left = `${newX}px`;
            }
            if (newY >= 0 && newY + this.resizableDiv.offsetHeight <= parentRect.height) {
                this.resizableDiv.style.top = `${newY}px`;
            }
        });
    }

    #stopDrag() { // Private method
        this.isDragging = false;
        window.removeEventListener("mousemove", this.#drag);
        window.removeEventListener("mouseup", this.#stopDrag);
    }
}


