// The hero letters take their tint from the part of the film that is behind them.
const video = document.querySelector('#hero-video');
const poster = document.querySelector('img.hero-architecture');
const canvas = document.createElement('canvas');
canvas.width = 24;
canvas.height = 14;
const context = canvas.getContext('2d', { willReadFrequently: true });

function takeLight(source, width, height) {
  if (!context || !width) return;
  // The headline covers the right side of the frame, from about a quarter to two thirds of its height.
  context.drawImage(source, width * .42, height * .22, width * .56, height * .46, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) sum[c] += data[i + c];
  const peak = Math.max(...sum) || 1;
  // Keep the hue, stay bright: no channel drops below 192, so the words remain readable on every shot.
  // Grey shots carry no hue of their own; they get the warm evening light of the About page instead.
  const warm = Math.max(0, 1 - (1 - Math.min(...sum) / peak) / .2);
  const tint = sum.map((value, c) => {
    const scene = Math.max(192, 255 * Math.pow(value / peak, 2.2));
    return Math.round(scene + ([255, 214, 172][c] - scene) * warm);
  });
  document.documentElement.style.setProperty('--hero-light', `rgb(${tint.join(' ')})`);
}

if (video && poster) {
  const fromPoster = () => takeLight(poster, poster.naturalWidth, poster.naturalHeight);
  if (poster.complete) fromPoster(); else poster.addEventListener('load', fromPoster, { once: true });
  setInterval(() => {
    if (!video.paused && !document.hidden && video.readyState > 1) takeLight(video, video.videoWidth, video.videoHeight);
  }, 700);
}
