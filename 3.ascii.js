// Real-time Canvas ASCII Engine
class AsciiEngine {
  constructor(canvas, width = 80, height = 40) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = width;
    this.height = height;
    this.asciiChars = 'Ñ@#W$9876543210?!abc;:+i,_. ';
  }

  fromImage(image) {
    const w = this.width;
    const h = this.height;
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = w;
    tempCanvas.height = h;
    const tCtx = tempCanvas.getContext('2d');
    tCtx.drawImage(image, 0, 0, w, h);
    const imgData = tCtx.getImageData(0, 0, w, h).data;

    let ascii = '';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const offset = (y * w + x) * 4;
        const r = imgData[offset];
        const g = imgData[offset + 1];
        const b = imgData[offset + 2];
        const avg = (r + g + b) / 3;
        const charIdx = Math.floor((avg / 255) * (this.asciiChars.length - 1));
        ascii += this.asciiChars[charIdx];
      }
      ascii += '\n';
    }
    return ascii;
  }
}
