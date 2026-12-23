const {contextBridge} = require('electron');
contextBridge.exposeInMainWorld('althivoMac', process.platform === 'darwin');
contextBridge.exposeInMainWorld('althivoPanes', true);
