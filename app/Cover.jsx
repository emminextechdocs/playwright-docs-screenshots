import React from 'react';

// Each project color maps to a reproducible landscape in the grid.
const palettes = [
  ['#b8ded2', '#ffecc1', '#68ada1', '#32847c', '#115f5b', '#063f43'],
  ['#ffcd96', '#ffebcc', '#ffa576', '#f68458', '#d85e46', '#a5383b'],
  ['#ccc2fa', '#ffe5ee', '#a89de7', '#887bd5', '#6052bb', '#44388e'],
  ['#98c5f0', '#f8efdb', '#6eace0', '#4081c4', '#315ba4', '#163b73'],
  ['#f6bcd5', '#ffead3', '#f2a0bb', '#e27899', '#c05484', '#923e6a'],
  ['#ffd788', '#ffefc2', '#f5b148', '#e79736', '#cb702e', '#994726'],
];

function paint(canvas, index) {
  if (!canvas) return;
  const context = canvas.getContext('2d');
  const colors = palettes[index];
  const sky = context.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, colors[0]);
  sky.addColorStop(1, colors[1]);
  context.fillStyle = sky;
  context.fillRect(0, 0, 900, 260);
  context.fillStyle = '#fff5d8';
  context.beginPath();
  context.arc([620, 275, 710, 370, 595, 470][index], 104, 64, 0, Math.PI * 2);
  context.fill();
  for (let layer = 0; layer < 4; layer++) {
    const phase = index * 2.4 + layer * 1.7;
    context.beginPath();
    context.moveTo(0, 260);
    for (let x = 0; x <= 900; x += 2) {
      const wave = Math.sin(x / 145 + phase) * 41 + Math.cos(x / 92 + layer) * 17;
      const peak = Math.abs(Math.sin(x / 164 + phase)) * 95 - 54;
      let height = index === 3 || index === 0 ? peak : wave;
      if (index === 0 || index === 3) {
        height += 5 * Math.sin(x / 11 + phase) + 3 * Math.cos(x / 4) + Math.sin(x * 4) * 2;
      }
      context.lineTo(x, 136 + layer * 34 + height);
    }
    context.lineTo(900, 260);
    context.fillStyle = colors[layer + 2];
    context.fill();
  }
}

export default function Cover({ index }) {
  return (
    <canvas
      className="cover"
      width="900"
      height="260"
      aria-hidden="true"
      ref={(canvas) => paint(canvas, index)}
    />
  );
}
