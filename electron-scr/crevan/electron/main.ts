
import { app } from 'electron';
import { init } from './app/app.manager';

app.whenReady().then(() => {
    init();
})
