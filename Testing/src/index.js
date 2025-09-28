"use strict";
class VideoJSPlayer {
    constructor(src, viewer, viewerOptions) {
        this.mediaElement = document.createElement('video');
        this.userEvents = [
            {
                name: 'play',
                func: this.play,
            },
            {
                name: 'pause',
                func: this.pause,
            },
            {
                name: 'stop',
                func: this.stop,
            },
            {
                name: 'mute',
                func: this.mute,
            },
            {
                name: 'unmute',
                func: this.unmute,
            },
            {
                name: 'setVolume',
                func: this.setVolume,
            },
        ];
        !src && console.error('src is required');
        !viewer && console.error('viewer is required');
        this.src = src;
        this.viewer = viewer;
        this.viewerOptions = viewerOptions;
        this.init();
        console.log('VideoJSPlayer');
    }
    init() {
        this.mediaElement.src = this.src;
        this.mediaElement.setAttribute('controls', 'false');
        this.viewer.appendChild(this.mediaElement);
        this.assignEvents();
    }
    assignEvents() {
    }
    play() {
        this.mediaElement.play();
    }
    pause() {
        this.mediaElement.pause();
    }
    stop() {
        this.mediaElement.pause();
        this.mediaElement.currentTime = 0;
    }
    mute() {
        this.mediaElement.muted = true;
    }
    unmute() {
        this.mediaElement.muted = false;
    }
    setVolume(volume) {
        this.mediaElement.volume = volume;
    }
}
