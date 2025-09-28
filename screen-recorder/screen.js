"use strict";

let screenData = [];
let videoData = [];
let audioData = [];
let currentDevice = {
    currentAudioDevice: null,
    currentVideoDevice: null,
};
let isDownloadSeprate = false;

const PERMISSION = { CAMERA: 'camera', MICROPHONE: 'microphone', SCREEN: 'display-capture' };
const PERMISSION_STATUS = { GRANTED: 'granted', PROMPT: 'prompt', DENIED: 'denied' };
const kindOfDevicesRequired = ['audioinput', 'videoinput'];

let microphoneMedia, cameraMedia, displayMedia;
let cameraRecorder, screenRecorder, canvasCombinedRecorder;
let cameraChunks = [], screenChunks = [], canvasChunks = [];
let cameraDevice = [], microphoneDevice = [];

const defaultConstraints = {
    video: { facingMode: 'user', width: 1280, height: 720, frameRate: { ideal: 30 } },
    audio: true,
    screen: { video: true, audio: true }
};

async function checkPermissions() {
    let permissionObj = {};
    for (const name in PERMISSION) {
        const result = await navigator.permissions.query({ name: PERMISSION[name] });
        permissionObj[name] = result.state;
    }
    return permissionObj;
}

async function getAvailableDevices() {
    let devices = await navigator.mediaDevices.enumerateDevices();
    cameraDevice = [];
    microphoneDevice = [];
    devices.forEach(device => {
        if (kindOfDevicesRequired.includes(device.kind) && device.deviceId) {
            if (device.kind === 'audioinput') {
                microphoneDevice.push(device);
            } else if (device.kind === 'videoinput') {
                cameraDevice.push(device);
            }
        }
    });
}

async function setDevice(permission, deviceId) {
    try {
        const constraints = getMediaConstraints(permission, deviceId);
        if (permission === PERMISSION.CAMERA) {
            if (cameraMedia) cameraMedia.getTracks().forEach(track => track.stop());
            cameraMedia = await navigator.mediaDevices.getUserMedia(constraints);
            currentDevice.currentVideoDevice = cameraDevice.find(device => device.deviceId === cameraMedia.getVideoTracks()[0].getSettings().deviceId);
        } else if (permission === PERMISSION.MICROPHONE) {
            if (microphoneMedia) microphoneMedia.getTracks().forEach(track => track.stop());
            microphoneMedia = await navigator.mediaDevices.getUserMedia(constraints);
            currentDevice.currentAudioDevice = microphoneDevice.find(device => device.deviceId === microphoneMedia.getAudioTracks()[0].getSettings().deviceId);
        }
    } catch (e) {
        console.error(e);
    }
}

function getMediaConstraints(permission, deviceId) {
    let constraints = {};
    switch (permission) {
        case PERMISSION.CAMERA:
            constraints = { video: { ...defaultConstraints.video, deviceId: deviceId ? { exact: deviceId } : undefined } };
            break;
        case PERMISSION.MICROPHONE:
            constraints = { audio: { ...defaultConstraints.audio, deviceId: deviceId ? { exact: deviceId } : undefined } };
            break;
        case PERMISSION.SCREEN:
            constraints = defaultConstraints.screen;
            break;
    }
    return constraints;
}

async function manageMediaStream(permission, action, deviceId = null) {
    let permissionObj = await checkPermissions();
    if (permissionObj[permission] !== PERMISSION_STATUS.GRANTED || !getMediaStream(permission)) {
        await askMediaPermission(permission, deviceId);
        await getAvailableDevices();
    }
}

async function askMediaPermission(permission, deviceId) {
    try {
        const constraints = getMediaConstraints(permission, deviceId);
        if (permission === PERMISSION.CAMERA) {
            cameraMedia = await navigator.mediaDevices.getUserMedia(constraints);
            currentDevice.currentVideoDevice = cameraDevice.find(device => device.deviceId === cameraMedia.getVideoTracks()[0].getSettings().deviceId);
        } else if (permission === PERMISSION.MICROPHONE) {
            microphoneMedia = await navigator.mediaDevices.getUserMedia(constraints);
            currentDevice.currentAudioDevice = microphoneDevice.find(device => device.deviceId === microphoneMedia.getAudioTracks()[0].getSettings().deviceId);
        } else if (permission === PERMISSION.SCREEN) {
            displayMedia = await navigator.mediaDevices.getDisplayMedia(constraints);
        }
    } catch (e) {
        console.error(e);
    }
}

function getMediaStream(permission) {
    switch (permission) {
        case PERMISSION.CAMERA:
            return cameraMedia;
        case PERMISSION.MICROPHONE:
            return microphoneMedia;
        case PERMISSION.SCREEN:
            return displayMedia;
        default:
            return null;
    }
}

function stopMediaStream(permission) {
    let mediaStream = getMediaStream(permission);
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        switch (permission) {
            case PERMISSION.CAMERA:
                cameraMedia = null;
                break;
            case PERMISSION.MICROPHONE:
                microphoneMedia = null;
                break;
            case PERMISSION.SCREEN:
                displayMedia = null;
                break;
        }
    }
}

async function startCamera() {
    await manageMediaStream(PERMISSION.CAMERA);
}

async function startMicrophone() {
    await manageMediaStream(PERMISSION.MICROPHONE);
}

async function shareScreen() {
    await manageMediaStream(PERMISSION.SCREEN);
}

async function stopCamera() {
    await stopMediaStream(PERMISSION.CAMERA);
}

async function stopMicrophone() {
    await stopMediaStream(PERMISSION.MICROPHONE);
}

async function stopScreen() {
    await stopMediaStream(PERMISSION.SCREEN);
}

async function pauseSystemAudio() {
    if (displayMedia) {
        displayMedia.getAudioTracks().forEach(track => track.enabled = false);
    }
}

async function resumeSystemAudio() {
    if (displayMedia) {
        displayMedia.getAudioTracks().forEach(track => track.enabled = true);
    }
}

async function startRecording() {
    clear();
    const stream = new MediaStream();
    if (cameraMedia) stream.addTrack(cameraMedia.getVideoTracks()[0]);
    if (microphoneMedia) stream.addTrack(microphoneMedia.getAudioTracks()[0]);
    if (displayMedia) stream.addTrack(displayMedia.getVideoTracks()[0]);

    cameraRecorder = new MediaRecorder(stream);
    screenRecorder = new MediaRecorder(stream);
    canvasCombinedRecorder = new MediaRecorder(stream);

    cameraChunks = [];
    screenChunks = [];
    canvasChunks = [];

    cameraRecorder.ondataavailable = e => cameraChunks.push(e.data);
    screenRecorder.ondataavailable = e => screenChunks.push(e.data);
    canvasCombinedRecorder.ondataavailable = e => canvasChunks.push(e.data);

    cameraRecorder.start();
    screenRecorder.start();
    canvasCombinedRecorder.start();
}

async function stopRecording() {
    if (cameraRecorder) cameraRecorder.stop();
    if (screenRecorder) screenRecorder.stop();
    if (canvasCombinedRecorder) canvasCombinedRecorder.stop();
}

async function pauseRecording() {
    if (cameraRecorder) cameraRecorder.pause();
    if (screenRecorder) screenRecorder.pause();
    if (canvasCombinedRecorder) canvasCombinedRecorder.pause();
}

async function resumeRecording() {
    if (cameraRecorder) cameraRecorder.resume();
    if (screenRecorder) screenRecorder.resume();
    if (canvasCombinedRecorder) canvasCombinedRecorder.resume();
}

function clear() {
    [cameraMedia, microphoneMedia, displayMedia].forEach(media => {
        if (media) {
            media.getTracks().forEach(track => track.stop());
        }
    });
    cameraMedia = null;
    microphoneMedia = null;
    displayMedia = null;
}
