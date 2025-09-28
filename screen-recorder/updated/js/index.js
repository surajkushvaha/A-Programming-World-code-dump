import createResizableDraggableDiv from "./resizableDiv.js";
import MediaHandler from "./mediaHandler.js";

const buttonsConfig = [
    { id: 'record-stop-btn', icon: 'fa-record-vinyl', title: 'Start/Stop', toggleIcons: ['fa-record-vinyl', 'fa-stop'] },
    { id: 'play-pause-btn', icon: 'fa-pause', title: 'Pause/Resume', toggleIcons: ['fa-pause', 'fa-play'] },
    { id: 'new-save-btn', icon: 'fa-floppy-disk', title: 'New/Save' },
    { id: 'microphone-btn', icon: 'fa-microphone', title: 'Mic On/Off', toggleIcons: ['fa-microphone', 'fa-microphone-slash'] },
    { id: 'audio-btn', icon: 'fa-volume-high', title: 'Audio On/Off', toggleIcons: ['fa-volume-high', 'fa-volume-mute'] },
    { id: 'camera-btn', icon: 'fa-video', title: 'Camera On/Off', toggleIcons: ['fa-video', 'fa-video-slash'] },
    { id: 'screen-btn', icon: 'fa-laptop-medical', title: 'Screen On/Off', toggleIcons: ['fa-laptop-medical', 'fa-laptop'] },
    { id: 'settings-btn', icon: 'fa-gear', title: 'Settings' },
    { id: 'download-btn', icon: 'fa-download', title: 'Download' },
    { id: 'capture-btn', icon: 'fa-camera', title: 'Capture Screen' }
];

const mediaHandler = new MediaHandler();
const previewVideoBehaviour = {
    screen: false, camera: false, microphone: false, canvas: true, previewStarted: false,
    recording: false, paused: false, invert: false
};
let backgroundVideo, miniscreenVideo;

const controlBar = document.getElementById('control-bar');
buttonsConfig.forEach(({ id, icon, title, toggleIcons }) => {
    const btn = document.createElement('button');
    btn.className = `control-btn fa-solid ${icon}`;
    btn.id = id;
    btn.title = title;
    btn.addEventListener('click', () => handleButtonClick(id, toggleIcons));
    controlBar.appendChild(btn);
});

const parentContainer = document.createElement('div');
parentContainer.id = "parentContainer";
document.getElementById('canvas-item').appendChild(parentContainer);
const miniscreen = createResizableDraggableDiv(parentContainer, "miniscreen");
const [cameraPreview, screenPreview, microphonePreview] = ['camera', 'screen', 'microphone'].map(id => document.getElementById(id));
miniscreen.classList.add('hide');
const buttonActions = {
    'record-stop-btn': () => previewVideoBehaviour.recording ? stopRecording() : startRecording(),
    'play-pause-btn': () => previewVideoBehaviour.paused ? resumeRecording() : pauseRecording(),
    'new-save-btn': () => previewVideoBehaviour.recording ? downloadRecording() : updateUIForNewRecording(),
    'microphone-btn': () => previewVideoBehaviour.microphone ? stopMicrophone() : startMicrophone(),
    'audio-btn': () => previewVideoBehaviour.audio ? stopAudio() : startAudio(),
    'camera-btn': () => previewVideoBehaviour.camera ? stopCamera() : startCamera(),
    'screen-btn': () => previewVideoBehaviour.screen ? stopScreen() : startScreen(),
    'settings-btn': toggleSettings,
    'capture-btn': captureScreen
};

function handleButtonClick(id, toggleIcons) {
    const btn = document.getElementById(id);
    if (toggleIcons) {
        toggleIcons.forEach(icon => btn.classList.toggle(icon));
    }
    buttonActions[id]?.();
}

async function startRecording() {
    previewVideoBehaviour.recording = true;
    await mediaHandler.startRecording(previewVideoBehaviour);
    updateUIForRecordingState();
}

async function stopRecording() {
    previewVideoBehaviour.recording = false;
    await mediaHandler.stopRecording();
    updateUIForRecordingState();
}

async function pauseRecording() {
    previewVideoBehaviour.paused = true;
    await mediaHandler.pauseRecording();
}

async function resumeRecording() {
    previewVideoBehaviour.paused = false;
    await mediaHandler.resumeRecording();
}

async function startCamera() {
    previewVideoBehaviour.camera = true;
    await mediaHandler.startCamera();
    cameraPreview.srcObject = mediaHandler.cameraMedia;
    cameraPreview.play();
    if (!previewVideoBehaviour.previewStarted) renderCanvas();
}

async function stopCamera() {
    previewVideoBehaviour.camera = false;
    await mediaHandler.stopCamera();
    cameraPreview.srcObject = null;
}

async function startScreen() {
    previewVideoBehaviour.screen = true;
    await mediaHandler.shareScreen();
    screenPreview.srcObject = mediaHandler.displayMedia;
    screenPreview.play();
    if (!previewVideoBehaviour.previewStarted) renderCanvas();
}

async function stopScreen() {
    previewVideoBehaviour.screen = false;
    await mediaHandler.stopScreen();
    screenPreview.srcObject = null;
}

async function startMicrophone() {
    previewVideoBehaviour.microphone = true;
    await mediaHandler.startMicrophone();
    microphonePreview.srcObject = mediaHandler.microphoneMedia;
    microphonePreview.play();
}

async function stopMicrophone() {
    previewVideoBehaviour.microphone = false;
    await mediaHandler.stopMicrophone();
    microphonePreview.srcObject = null;
}

async function startAudio() {
    previewVideoBehaviour.audio = true;
    await mediaHandler.resumeSystemAudio();
    microphonePreview.srcObject = mediaHandler.audioMedia;
    // microphonePreview.play();
}

async function stopAudio() {
    previewVideoBehaviour.audio = false;
    await mediaHandler.pauseSystemAudio();
    microphonePreview.srcObject = null;
}

async function captureScreen() {
    await mediaHandler.captureScreen();
}

async function captureCamera() {
    await mediaHandler.capturePhoto();
}

function downloadVideoFile() { mediaHandler.downloadVideo('camera'); }
function downloadScreenFile() { mediaHandler.downloadVideo('screen'); }
function downloadAudioFile() { mediaHandler.downloadVideo('microphone'); }
function downloadCombinedFile() { mediaHandler.downloadVideo('canvas'); }

function downloadRecording() {
    downloadVideoFile();
    downloadScreenFile();
    downloadAudioFile();
    downloadCombinedFile();
}

function toggleSettings() {
    const modal = document.getElementById('setting-modal');
    modal.classList.toggle('hide');
    document.getElementById('modal-close').addEventListener('click', () => modal.classList.add('hide'));
}

function showSaveDialog() {
    document.getElementById('save-dialog').classList.remove('hide');
}

function updateUIForRecordingState() {
    const isRecording = previewVideoBehaviour.recording;
    ['record-stop-btn', 'play-pause-btn'].forEach(id => document.getElementById(id).disabled = !isRecording);
    ['new-save-btn'].forEach(id => document.getElementById(id).disabled = isRecording);
    if (!isRecording) document.getElementById('save-dialog').classList.add('hide');
}

function updateUIForNewRecording() {
    document.getElementById('record-stop-btn').disabled = false;
    document.getElementById('play-pause-btn').disabled = true;
    document.getElementById('new-save-btn').disabled = true;
    Object.assign(previewVideoBehaviour, {
        screen: false, camera: false, microphone: false, previewStarted: false,
        recording: false, paused: false, invert: false
    });
}

function renderCanvas() {
    document.querySelector('#canvas')?.remove();
    assignVideoForCanvas();
    if (!backgroundVideo) {
        console.error('One or more required elements are missing.');
        return;
    }
    previewVideoBehaviour.previewStarted = true;
    const canvas = document.createElement('canvas');
    canvas.id = 'canvas';
    const ctx = canvas.getContext('2d');
    function drawToCanvas() {
        assignVideoForCanvas();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (!backgroundVideo.videoWidth || !backgroundVideo.videoHeight) {
            requestAnimationFrame(drawToCanvas);
            return;
        }
        canvas.width = backgroundVideo.videoWidth;
        canvas.height = backgroundVideo.videoHeight;
        ctx.drawImage(backgroundVideo, 0, 0, canvas.width, canvas.height);
        if (miniscreenVideo) {
            miniscreen.classList.remove('hide');
            const ratio = {
                width: canvas.width / canvas.offsetWidth,
                height: canvas.height / canvas.offsetHeight
            };
            ctx.drawImage(miniscreenVideo,
                ratio.width * miniscreen.offsetLeft,
                ratio.height * miniscreen.offsetTop,
                ratio.width * miniscreen.offsetWidth,
                ratio.height * miniscreen.offsetHeight);
        } else {
            miniscreen.classList.add('hide');
        }
        requestAnimationFrame(drawToCanvas);
    }
    drawToCanvas();
    parentContainer.appendChild(canvas);
}

function assignVideoForCanvas() {
    if (previewVideoBehaviour.screen && previewVideoBehaviour.camera) {
        backgroundVideo = previewVideoBehaviour.invert ? cameraPreview : screenPreview;
        miniscreenVideo = previewVideoBehaviour.invert ? screenPreview : cameraPreview;
    } else if (previewVideoBehaviour.screen) {
        backgroundVideo = screenPreview;
    } else if (previewVideoBehaviour.camera) {
        backgroundVideo = cameraPreview;
    } else {
        backgroundVideo = null;
    }
}

function showDownloadModal() {
    document.getElementById('download-modal').classList.remove('hide');
}

document.getElementById('download-btn').addEventListener('click', showDownloadModal);
document.getElementById('download-modal-close').addEventListener('click', () => {
    document.getElementById('download-modal').classList.add('hide');
});
document.getElementById('download-video-btn').addEventListener('click', downloadVideoFile);
document.getElementById('download-screen-btn').addEventListener('click', downloadScreenFile);
document.getElementById('download-audio-btn').addEventListener('click', downloadAudioFile);
document.getElementById('download-combined-btn').addEventListener('click', downloadCombinedFile);
