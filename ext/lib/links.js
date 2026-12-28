// Where Adumbra lives on the internet.
const REPO = 'F4ir/adumbra';
export const NEWEST = `https://api.github.com/repos/${REPO}/releases/latest`;
export const DOWNLOAD = `https://github.com/${REPO}/releases/latest`;
export const FILES = v => `https://github.com/${REPO}/releases/download/v${v}/`;
// Rules that change more often than Adumbra itself.
export const LIVE = `https://raw.githubusercontent.com/${REPO}/main/live/`;
// The page for people who want to give something. Empty: no button.
export const DONATE = '';
export const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false; };
