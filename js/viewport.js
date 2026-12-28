// The canvas and the size of the world view. W, H, scale, dpr and groundY change on resize.

export const canvas = document.getElementById('game');
export const ctx = canvas.getContext('2d');

export let W = 800, H = 400, scale = 1, dpr = 1, groundY = 320;

export function resizeViewport() {
  const cw = window.innerWidth, ch = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  canvas.style.width = cw + 'px';
  canvas.style.height = ch + 'px';
  const aspect = cw / ch;
  if (aspect >= 1.3) {
    W = Math.min(400 * aspect, 1000);
    H = W / aspect;
  } else {
    W = 460;
    H = W / aspect;
  }
  scale = cw / W;
  groundY = H - Math.max(80, (H - 400) * 0.36 + 80);
}
