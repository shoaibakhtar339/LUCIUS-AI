const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("node:path");
const { spawn } = require("node:child_process");

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 780, minWidth: 760, minHeight: 560,
    backgroundColor: "#080d14",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  const target = process.env.LUCIUS_WEB_URL || "http://localhost:3000";
  win.loadURL(target);
}
app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

// Deliberately limited, explicit-approval desktop actions. This is a starter,
// not a remote shell or unrestricted computer-control agent.
const allowedApps = {
  notepad: { command: "notepad.exe", args: [] },
  calculator: { command: "calc.exe", args: [] },
  explorer: { command: "explorer.exe", args: [] }
};

ipcMain.handle("lucius:open-approved-app", async (_event, appName) => {
  if (typeof appName !== "string" || !Object.hasOwn(allowedApps, appName)) {
    throw new Error("That application is not on LUCIUS's approved app list.");
  }
  const spec = allowedApps[appName];
  const child = spawn(spec.command, spec.args, { detached: true, stdio: "ignore", shell: false });
  child.unref();
  return { ok: true, opened: appName };
});

ipcMain.handle("lucius:open-external-link", async (_event, url) => {
  const parsed = new URL(url);
  if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("Only web links are allowed.");
  await shell.openExternal(parsed.toString());
  return { ok: true };
});
