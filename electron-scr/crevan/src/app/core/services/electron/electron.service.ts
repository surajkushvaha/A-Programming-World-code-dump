import { Injectable } from "@angular/core";

export interface ElectronAPI {
    sendMessage(channel: string, data: any): void;
    getData(channel: string): Promise<any>;
    onDataUpdate(callback: (event: any, data: any) => void): void;
}

@Injectable({
    providedIn: 'root'
})
export class ElectronService {
    private electronAPI: ElectronAPI;
    constructor() {
        this.electronAPI = (window as any)['electron'];
        if (!this.electronAPI) {
            throw new Error('Could not find electronAPI may be this is not an electron app');
        }
    }

    sendMessage(channel: string, data: any) {
        this.electronAPI.sendMessage(channel, data);
    }

    getData(channel: string) {
        return this.electronAPI.getData(channel);
    }

    onUpdateData(callback: (event: any, data: any) => void) {
        this.electronAPI.onDataUpdate(callback);
    }
}