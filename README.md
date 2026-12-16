# LUCIUS Windows companion (developer preview)

This Electron shell loads the LUCIUS web app and exposes only a tiny, explicit allowlist:
- Notepad
- Calculator
- File Explorer

It does **not** provide arbitrary shell execution, keystroke injection, unrestricted file access, background surveillance, or remote control. Add further actions only with narrow schemas, clear user approval, audit logs, and least-privilege permissions.

## Run for development
1. Start the main Next.js app from the project root (`npm install`, configure `.env.local`, then `npm run dev`).
2. In another terminal: `cd desktop && npm install`
3. Set `LUCIUS_WEB_URL=http://localhost:3000` if needed, then run `npm start`.

For packaging/signing and a production installer, configure an Electron packaging tool and code signing. This folder is a developer scaffold, not a signed Windows installer.
