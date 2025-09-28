import { Injectable } from '@angular/core';
import { ElectronService } from '../electron/electron.service';

@Injectable({
  providedIn: 'root'
})
export class WindowServiceService {

  constructor(private electronSevice: ElectronService) { }

  closeWindow() {
    this.electronSevice.sendMessage('close-window', null);
  }

  minimizeWindow() {
    this.electronSevice.sendMessage('minimize-window', null);
  }

  maximizeWindow() {
    this.electronSevice.sendMessage('maximize-window', null);
  }
}
