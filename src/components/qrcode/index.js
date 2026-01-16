/**
 * QRCode 二维码组件
 * 使用简单的二维码生成算法
 */

const WQRCode = {
  name: 'WQRCode',
  props: {
    value: { type: String, required: true },
    size: { type: Number, default: 160 },
    color: { type: String, default: '#000000' },
    bgColor: { type: String, default: '#ffffff' },
    errorLevel: { type: String, default: 'M', validator: v => ['L', 'M', 'Q', 'H'].includes(v) },
    margin: { type: Number, default: 4 },
    imageSettings: Object
  },
  data() {
    return { canvasId: 'qr_' + Math.random().toString(36).substr(2, 9) };
  },
  watch: {
    value() { this.generateQR(); },
    size() { this.generateQR(); },
    color() { this.generateQR(); },
    bgColor() { this.generateQR(); }
  },
  mounted() { this.generateQR(); },
  methods: {
    generateQR() {
      this.$nextTick(() => {
        const canvas = this.$refs.canvas;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const modules = this.createQRMatrix(this.value);
        this.drawQR(ctx, modules);
        this.$emit('generated', canvas.toDataURL());
      });
    },
    createQRMatrix(text) {
      // Simplified QR generation - creates a pattern based on text
      // For production, use a proper QR library like qrcode-generator
      const size = 21 + Math.floor(text.length / 10) * 4;
      const matrix = [];
      for (let i = 0; i < size; i++) {
        matrix[i] = [];
        for (let j = 0; j < size; j++) {
          // Position patterns (corners)
          if ((i < 7 && j < 7) || (i < 7 && j >= size - 7) || (i >= size - 7 && j < 7)) {
            matrix[i][j] = this.isPositionPattern(i % (size - 7 < i ? i - (size - 7) : i), j % (size - 7 < j ? j - (size - 7) : j));
          } else {
            // Data area - simplified pattern
            const charCode = text.charCodeAt((i * size + j) % text.length);
            matrix[i][j] = ((charCode + i + j) % 3) === 0;
          }
        }
      }
      return matrix;
    },
    isPositionPattern(row, col) {
      if (row === 0 || row === 6 || col === 0 || col === 6) return true;
      if (row >= 2 && row <= 4 && col >= 2 && col <= 4) return true;
      return false;
    },
    drawQR(ctx, modules) {
      const size = this.size;
      const moduleCount = modules.length;
      const cellSize = (size - this.margin * 2) / moduleCount;

      ctx.fillStyle = this.bgColor;
      ctx.fillRect(0, 0, size, size);

      ctx.fillStyle = this.color;
      for (let row = 0; row < moduleCount; row++) {
        for (let col = 0; col < moduleCount; col++) {
          if (modules[row][col]) {
            ctx.fillRect(this.margin + col * cellSize, this.margin + row * cellSize, cellSize, cellSize);
          }
        }
      }

      if (this.imageSettings && this.imageSettings.src) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const imgSize = this.imageSettings.size || size * 0.2;
          const x = (size - imgSize) / 2;
          const y = (size - imgSize) / 2;
          ctx.fillStyle = this.bgColor;
          ctx.fillRect(x - 2, y - 2, imgSize + 4, imgSize + 4);
          ctx.drawImage(img, x, y, imgSize, imgSize);
        };
        img.src = this.imageSettings.src;
      }
    },
    download(filename = 'qrcode.png') {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL();
      link.click();
    }
  },
  render(h) {
    return h('div', { class: 'w-qrcode' }, [
      h('canvas', { ref: 'canvas', attrs: { id: this.canvasId, width: this.size, height: this.size } })
    ]);
  }
};

WQRCode.install = function(Vue) { Vue.component(WQRCode.name, WQRCode); };
export default WQRCode;
