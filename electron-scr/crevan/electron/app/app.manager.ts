import { app, BrowserWindow, screen, session } from "electron";
import { sharedService } from "./shared.service";
import path from 'path';
import { eventInitializer } from "./ipc.handler";
import debug from 'electron-debug';
import electronReloader from 'electron-reloader';
import { existsSync } from 'fs';
export const init = () => {
    try {
        // This method will be called when Electron has finished
        // initialization and is ready to create browser windows.
        // Some APIs can only be used after this event occurs.
        // Added 400 ms to fix the black background issue while using transparent window. More detais at https://github.com/electron/electron/issues/15947
        app.on('ready', () => setTimeout(createWindow, 400));

        // Quit when all windows are closed.
        app.on('window-all-closed', () => {
            // On OS X it is common for applications and their menu bar
            // to stay active until the user quits explicitly with Cmd + Q
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });

        app.on('activate', () => {
            let win: BrowserWindow = sharedService.get('win') as BrowserWindow;
            // On OS X it's common to re-create a window in the app when the
            // dock icon is clicked and there are no other windows open.
            if (win === null) {
                createWindow();
            }
        });

    } catch (e) {
        // Catch Error
        throw e;
    }
}

const createWindow = () => {
    const args = process.argv.slice(1),
        serve = args.some(val => val === '--serve');
    const size = screen.getPrimaryDisplay().workAreaSize;


    console.log('create window');
    let win: BrowserWindow | null = new BrowserWindow({
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
        autoHideMenuBar: true,
        center: true,
        show: true,
        closable: true,
        fullscreen: false,
        fullscreenable: false,
        frame: true,
        hasShadow: true,
        disableAutoHideCursor: false,
        focusable: true,
        icon: './ui/browser/favicon.ico',
        maximizable: true,
        minimizable: true,
        movable: true,
        modal: true,
        resizable: true,
        visualEffectState: "active",
        title: 'Electron App',
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            accessibleTitle: 'Electron App',
            allowRunningInsecureContent: (serve),
            devTools: true,
            enableWebSQL: true,
            experimentalFeatures: true,
            backgroundThrottling: true,
            defaultEncoding: 'UTF-8',
            defaultFontFamily: {
                cursive: 'cursive',
                fantasy: 'fantasy',
                monospace: 'monospace',
                sansSerif: 'sans-serif',
                serif: 'serif',
                math: 'math',
                standard: 'standard'
            },
            defaultFontSize: 12,
            defaultMonospaceFontSize: 12,
            minimumFontSize: 6,
            spellcheck: true,
            webviewTag: true,
            webgl: true,
            safeDialogs: true,
            javascript: true,
            plugins: false,
            webSecurity: true,
            zoomFactor: 1.0,
            v8CacheOptions: 'code',
            transparent: true,
            textAreasAreResizable: false,
            session: session.defaultSession,
            scrollBounce: true,
            sandbox: false,
            preload: path.join(__dirname, '..', 'preload.js'),
            navigateOnDragDrop: true,
            images: true,
            imageAnimationPolicy: 'animate',
        }
    });
    if (serve) {
        debug();

        electronReloader(module);
        win.loadURL('http://localhost:4200');
    } else {
        // Path when running electron executable
        let pathIndex = './index.html';

        if (existsSync(path.join(__dirname, '../dist/index.html'))) {
            // Path when running electron in local folder
            pathIndex = '../dist/index.html';
        }

        const url = new URL(path.join('file:', __dirname, pathIndex));
        win.loadURL(url.href);
    }
    win.on('closed', () => {
        // Dereference the window object, usually you would store window
        // in an array if your app supports multi windows, this is the time
        // when you should delete the corresponding element.
        win = null;
    });
    eventInitializer();
    sharedService.set('win', win);
}