export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, down: false, clicked: false };
    this.keys = new Set();

    window.addEventListener('mousemove', event => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = event.clientX - rect.left;
      this.mouse.y = event.clientY - rect.top;
    });

    window.addEventListener('mousedown', event => {
      if (event.button !== 0) return;
      this.mouse.down = true;
      this.mouse.clicked = true;
    });

    window.addEventListener('mouseup', event => {
      if (event.button !== 0) return;
      this.mouse.down = false;
    });

    window.addEventListener('keydown', event => {
      this.keys.add(event.code);
    });

    window.addEventListener('keyup', event => {
      this.keys.delete(event.code);
    });
  }

  consumeClick() {
    const wasClicked = this.mouse.clicked;
    this.mouse.clicked = false;
    return wasClicked;
  }

  consumeKey(code) {
    if (!this.keys.has(code)) return false;
    this.keys.delete(code);
    return true;
  }
}
