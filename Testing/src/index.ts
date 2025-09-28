interface ViewerOption {
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  poster?: boolean;
  src?: string;
  volume?: number;
  controls?: boolean;
  width?: number;
  height?: number;
  posterImage?: string;
  settings?: boolean;
  fullscreen?: boolean;
}

class VideoJSPlayer {
  mediaElement: HTMLMediaElement = document.createElement('video');
  src!: string;
  viewer!: HTMLElement;
  viewerOptions!: ViewerOption;
  userEvents: any = [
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
  constructor(src: string, viewer: HTMLElement, viewerOptions: ViewerOption) {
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

  setVolume(volume: number) {
    this.mediaElement.volume = volume;
  }
}
