import { desktopCapturer } from "electron";

export async function getAllScreenSources() {
    return await desktopCapturer.getSources({ types: ['screen', 'window'] });
}
