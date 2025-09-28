import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root',
})
export class WebrtcService {
  private socket: Socket;
  private peerConnection: RTCPeerConnection;
  localStream: MediaStream | undefined;
  remoteStream: Subject<MediaStream | undefined> = new Subject();
  remoteObservable = this.remoteStream.asObservable();

  constructor() {
    // Connect to the signaling server
    this.socket = io('http://localhost:3000');

    // Set up peer connection
    this.peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    // Listen for ICE candidates and send them to the other peer
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit('ice-candidate', {
          candidate: event.candidate,
          targetUsername: this.targetUsername, // Send to the specific user
        });
      }
    };

    // When remote stream is received, handle it
    this.peerConnection.ontrack = (event) => {
      console.log(event);
      this.remoteStream.next(event.streams[0]);
      // this.remoteStream = event.streams[0];
    };

    // Handle incoming WebRTC offers, answers, and ICE candidates
    this.socket.on('offer', async ({ offer, sender }) => {
      await this.peerConnection.setRemoteDescription(offer);
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);
      this.socket.emit('answer', { answer, sender }); // Send the answer back to the offerer
    });

    this.socket.on('answer', async (answer) => {
      await this.peerConnection.setRemoteDescription(answer);
    });

    this.socket.on('ice-candidate', (candidate) => {
      this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    });
  }

  // Register the current user by username
  register(username: string) {
    this.socket.emit('register', username);
  }

  // Target username for sending offers/answers
  targetUsername!: string;

  // Access the user's camera and microphone
  async initLocalStream() {
    this.localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    this.localStream
      .getTracks()
      .forEach((track) =>
        this.peerConnection.addTrack(track, this.localStream!)
      );
  }

  // Create an offer and send it to the target user
  async makeCall(targetUsername: string) {
    this.targetUsername = targetUsername;
    const offer = await this.peerConnection.createOffer();
    await this.peerConnection.setLocalDescription(offer);
    this.socket.emit('offer', { offer, targetUsername });
  }
}
