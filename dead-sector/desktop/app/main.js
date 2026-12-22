const {app,BrowserWindow,shell,globalShortcut}=require('electron');
if(!app.requestSingleInstanceLock()&&!process.argv.includes('--multi'))app.quit();
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.whenReady().then(()=>{
  const w=new BrowserWindow({width:1280,height:760,minWidth:800,minHeight:480,backgroundColor:'#121014',title:'DEAD SECTOR: ZERO HOUR',icon:__dirname+'/icon.png',autoHideMenuBar:true,fullscreen:!process.argv.includes('--windowed'),webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
  w.removeMenu();w.loadFile('index.html');
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.webContents.on('will-navigate',e=>e.preventDefault());
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F11'||(i.alt&&i.key==='Enter'))){w.setFullScreen(!w.isFullScreen());e.preventDefault()}});
});
app.on('window-all-closed',()=>app.quit());
