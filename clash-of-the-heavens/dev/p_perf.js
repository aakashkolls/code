() => {
  UI.tick = () => {}; UI.drawTitle = () => {}; UI.screen = 'game'; resize(); Sound.play = () => {}; Sound.music = () => {}; UI.results = () => {};
  startMatch({ gods: ['kali', 'shiva'], cpu: ['hard', 'hard'] }); paused = true; UI.dirty = false; let ts = 0, tr = 0, worst = 0, n = 0, parts = 0;
  for (let i = 0; i < 500 && G.phase !== 'over'; i++) { let a = performance.now(); step(); let b = performance.now(); ts += b - a; if (i % 4 === 0) { render(0.5); ctx.getImageData(0, 0, 1, 1); const c = performance.now(); tr += c - b; worst = Math.max(worst, c - b); n++; } parts = Math.max(parts, FX.parts.length); }
  return { log: { canvas: [canvas.width, canvas.height], stepMs: +(ts / 500).toFixed(3), renderMsSoftware: +(tr / n).toFixed(1), worst: +worst.toFixed(1), maxParticles: parts } };
}
