
import { app } from 'electron';
import { init } from './app/app.manager';
console.log('Main is running');
app.whenReady().then(() => {
    console.log('App is ready');
    init();
})
