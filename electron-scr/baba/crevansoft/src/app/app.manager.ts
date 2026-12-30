import { app, BrowserWindow, screen, session } from "electron";
import { sharedService } from "./shared.service";
import path from 'path';
import { pathToFileURL } from 'node:url';
import { eventInitializer } from "./ipc.handler";
import electronReloader from "electron-reloader";
export const init = () => {
    try {
        console.log('init app');
        createWindow();

        app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });

        app.on('activate', () => {
            let win: BrowserWindow = sharedService.get('win') as BrowserWindow;
            if (win === null) {
                createWindow();
            }
        });

    } catch (e) {
        throw e;
    }
}

const createWindow = () => {
    const args = process.argv.slice(1),
        serve = args.some(val => val === '--serve');
    const size = screen.getPrimaryDisplay().workAreaSize;
    console.log(serve)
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
        icon: '../../crevan/browser/favicon.ico',
        maximizable: true,
        minimizable: true,
        movable: true,
        modal: true,
        resizable: true,
        visualEffectState: "active",
        title: 'Crevan',
        webPreferences: {
            allowRunningInsecureContent: (serve),
            nodeIntegration: false,
            contextIsolation: true,
            accessibleTitle: 'Crevan',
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
    console.log('window created');
    if (serve) {
        // debug();
        console.log('electron-reloader');
        // electron-reloader 2 expects the import.meta of an ES module; only its url is read.
        electronReloader({ url: pathToFileURL(__filename).href } as ImportMeta);
        win.loadURL('http://localhost:4200');
    } else {
        // Path when running electron executable
        // let pathIndex = '../crevan/browser/index.html';
        // const url = new URL(path.join('file:', __dirname, pathIndex));
        // win.loadURL(url.href);
        console.log('load file');
        win.loadFile(path.join(__dirname, "../crevan/browser/index.html"));
    }

    win.on('closed', () => {
        win = null;
    });
    eventInitializer();
    sharedService.set('win', win);
}