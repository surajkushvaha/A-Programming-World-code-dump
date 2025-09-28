const parentContainer = document.createElement('div');
let parentCanvasDiv = document.getElementById('canvas-item');
parentContainer.setAttribute('id', "parentContainer");
document.getElementById('canvas-item').appendChild(parentContainer);
new ResizableDraggableDiv(parentContainer, "miniscreen");

let cameraPreview = document.getElementById('camera');
let screenPreview = document.getElementById('screen');
let miniscreen = document.getElementById('miniscreen');
miniscreen.classList.add('hide');

let microphonePreview = document.getElementById('microphone');

let previewVideoBehaviour = {
    screen: false,
    camera: false,
    invert: false,
    previewStarted: false
};
let backgroundVideo, miniscreenVideo;

document.getElementById('camera-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    console.log(e);
    if (e.target.classList.contains('fa-video')) {
        previewVideoBehaviour.camera = true;
        await startCamera();
        cameraPreview.srcObject = cameraMedia;
        e.target.classList.remove('fa-video');
        e.target.classList.add('fa-video-slash');
        e.target.classList.add('active');
        !previewVideoBehaviour.previewStarted && renderCanvas();
    } else if (e.target.classList.contains('fa-video-slash')) {
        previewVideoBehaviour.camera = false;
        await stopCamera();
        e.target.classList.remove('fa-video-slash');
        e.target.classList.remove('active');
        e.target.classList.add('fa-video');
        cameraPreview.srcObject = null;
    }
    cameraPreview.play();
})

document.getElementById('screen-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    if (e.target.classList.contains('fa-laptop-medical')) {
        previewVideoBehaviour.screen = true;
        await shareScreen();
        screenPreview.srcObject = displayMedia;
        e.target.classList.remove('fa-laptop-medical');
        e.target.classList.add('fa-laptop');
        e.target.classList.add('active');
        !previewVideoBehaviour.previewStarted && renderCanvas();
    } else if (e.target.classList.contains('fa-laptop')) {
        previewVideoBehaviour.screen = false;
        await stopScreen();
        e.target.classList.remove('fa-laptop');
        e.target.classList.remove('active');
        e.target.classList.add('fa-laptop-medical');
        screenPreview.srcObject = null;
    }
    screenPreview.play();
})

document.getElementById('microphone-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    if (e.target.classList.contains('fa-microphone')) {
        assignVideoForCanvas();
        await startMicrophone();
        microphonePreview.srcObject = microphoneMedia;
        e.target.classList.remove('fa-microphone');
        e.target.classList.add('fa-microphone-slash');
        e.target.classList.add('active');
    } else if (e.target.classList.contains('fa-microphone-slash')) {
        await stopMicrophone();
        e.target.classList.remove('fa-microphone-slash');
        e.target.classList.remove('active');
        e.target.classList.add('fa-microphone');
        microphonePreview.srcObject = null;
    }
})

document.getElementById('settings-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    let settings = document.getElementById('setting-modal');
    settings.classList.remove('hide')
})
document.getElementById('modal-close').addEventListener('click', async (e) => {
    e.preventDefault();
    let settings = document.getElementById('setting-modal');
    settings.classList.add('hide')
})
async function download() {
    const downloadFile = (chunks, filename) => {
        if (chunks.length) {
            const blob = new Blob(chunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        }
    };

    downloadFile(cameraChunks, 'camera.webm');
    downloadFile(screenChunks, 'screen.webm');
    downloadFile(canvasChunks, 'canvas.webm');
}

function assignVideoForCanvas() {
    if (previewVideoBehaviour.screen && previewVideoBehaviour.camera) {
        backgroundVideo = previewVideoBehaviour.invert ? cameraPreview : screenPreview;
        miniscreenVideo = previewVideoBehaviour.invert ? screenPreview : cameraPreview;
    } else if (previewVideoBehaviour.screen) {
        backgroundVideo = screenPreview;
    } else if (previewVideoBehaviour.camera) {
        backgroundVideo = cameraPreview;
    }
}

function renderCanvas() {
    document.querySelector('#canvas')?.remove();
    assignVideoForCanvas();
    if (!backgroundVideo || !parentCanvasDiv) {
        console.error('One or more required elements are missing.');
        return;
    }

    let canvas = document.createElement('canvas');
    canvas.setAttribute('id', 'canvas');
    let ctx = canvas.getContext('2d');
    function drawToCanvas() {
        assignVideoForCanvas();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (backgroundVideo.videoWidth === 0 || backgroundVideo.videoHeight === 0) {
            requestAnimationFrame(drawToCanvas);
            return;
        }
        canvas.width = backgroundVideo.videoWidth;
        canvas.height = backgroundVideo.videoHeight;
        // ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(backgroundVideo, 0, 0, canvas.width, canvas.height);
        if (miniscreenVideo && miniscreenVideo.videoWidth && miniscreenVideo.videoHeight) {
            miniscreen.classList.remove('hide');
            let ratio = {
                width: canvas.width / canvas.offsetWidth,
                height: canvas.height / canvas.offsetHeight,
            };
            ctx.drawImage(
                miniscreenVideo,
                ratio.width * miniscreen.offsetLeft,
                ratio.height * miniscreen.offsetTop,
                ratio.width * miniscreen.offsetWidth,
                ratio.height * miniscreen.offsetHeight
            );
        } else {
            miniscreen.classList.add('hide');
        }
        requestAnimationFrame(drawToCanvas);
    }
    drawToCanvas();
    parentContainer.appendChild(canvas);
}
