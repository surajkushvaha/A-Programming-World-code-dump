import { BrowserWindow, desktopCapturer, ipcMain, session } from "electron"
import { sharedService } from "./shared.service"

const eventInitializer = () => {
    ipcMain.addListener('close-window', (e) => {
        console.log('closing')
        let win: BrowserWindow = sharedService.get('win') as BrowserWindow;
        win.close();
    })
    // session.defaultSession.setDisplayMediaRequestHandler((request, callback) => {
    //     console.log(request, callback)
    //     desktopCapturer.getSources({ types: ['screen', 'window'] }).then((sources) => {
    //         callback({ video: sources[0], audio: 'loopback' })
    //     })
    // }, { useSystemPicker: true })

    ipcMain.handle('get-screen-sources', async () => {
        return desktopCapturer.getSources({ types: ['screen', 'window'] });
    });

}

export { eventInitializer }