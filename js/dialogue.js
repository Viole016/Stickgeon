export const introDialogue = [
  {
    speaker: 'Stickman',
    text: 'Welcome to Stickgeon. It is mostly harmless. Mostly.'
  },
  {
    speaker: 'Stickman',
    text: 'In this dungeon, your cursor is your body. If attacks touch it, you get hurt.'
  },
  {
    speaker: 'Stickman',
    text: 'Click enemies to strike them, then dodge whatever they throw back.'
  },
  {
    speaker: 'Stickman',
    text: 'Pick a weapon. Sword is quick, axe sends waves, and hammer bonks everything nearby.'
  }
];

export class DialogueController {
  constructor({ screen, speakerEl, textEl, portraitCanvas, onComplete }) {
    this.screen = screen;
    this.speakerEl = speakerEl;
    this.textEl = textEl;
    this.portraitCanvas = portraitCanvas;
    this.portraitCtx = portraitCanvas.getContext('2d');
    this.onComplete = onComplete;
    this.lines = [];
    this.index = 0;
    this.animationTime = 0;
  }

  start(lines) {
    this.lines = lines;
    this.index = 0;
    this.showLine();
    this.screen.classList.remove('hidden');
  }

  advance() {
    this.index += 1;
    if (this.index >= this.lines.length) {
      this.screen.classList.add('hidden');
      this.onComplete?.();
      return;
    }
    this.showLine();
  }

  showLine() {
    const line = this.lines[this.index];
    this.speakerEl.textContent = line.speaker;
    this.textEl.textContent = line.text;
  }

  draw(dt) {
    if (this.screen.classList.contains('hidden')) return;
    this.animationTime += dt;
    const ctx = this.portraitCtx;
    const w = this.portraitCanvas.width;
    const h = this.portraitCanvas.height;
    const bob = Math.sin(this.animationTime / 260) * 5;
    const armSwing = Math.sin(this.animationTime / 330) * 0.16;

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.fillStyle = '#17110d';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#3b2b1d';
    ctx.lineWidth = 3;
    for (let x = 18; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 40, h);
      ctx.stroke();
    }

    const cx = w / 2;
    const headY = 62 + bob;
    ctx.strokeStyle = '#f5e9d1';
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.arc(cx, headY, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, headY + 28);
    ctx.lineTo(cx, headY + 92);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, headY + 48);
    ctx.lineTo(cx - 45, headY + 70 + Math.sin(armSwing) * 10);
    ctx.moveTo(cx, headY + 48);
    ctx.lineTo(cx + 45, headY + 70 - Math.sin(armSwing) * 10);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, headY + 92);
    ctx.lineTo(cx - 36, headY + 142);
    ctx.moveTo(cx, headY + 92);
    ctx.lineTo(cx + 36, headY + 142);
    ctx.stroke();

    ctx.fillStyle = '#f5e9d1';
    ctx.beginPath();
    ctx.arc(cx - 9, headY - 5, 3, 0, Math.PI * 2);
    ctx.arc(cx + 9, headY - 5, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
