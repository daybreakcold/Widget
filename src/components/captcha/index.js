/**
 * Captcha 验证码组件
 */

const WCaptcha = {
  name: 'WCaptcha',
  props: {
    width: { type: Number, default: 120 },
    height: { type: Number, default: 40 },
    length: { type: Number, default: 4 },
    chars: { type: String, default: 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789' },
    refreshOnClick: { type: Boolean, default: true },
    fontSize: { type: Number, default: 28 },
    fontFamily: { type: String, default: 'Arial' }
  },
  data() {
    return { code: '' };
  },
  mounted() { this.refresh(); },
  methods: {
    refresh() {
      this.code = this.generateCode();
      this.$nextTick(() => this.draw());
      this.$emit('change', this.code);
    },
    generateCode() {
      let code = '';
      for (let i = 0; i < this.length; i++) {
        code += this.chars.charAt(Math.floor(Math.random() * this.chars.length));
      }
      return code;
    },
    randomColor(min = 0, max = 255) {
      const r = Math.floor(Math.random() * (max - min) + min);
      const g = Math.floor(Math.random() * (max - min) + min);
      const b = Math.floor(Math.random() * (max - min) + min);
      return `rgb(${r},${g},${b})`;
    },
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      // Background
      ctx.fillStyle = this.randomColor(200, 255);
      ctx.fillRect(0, 0, this.width, this.height);

      // Draw text
      const charWidth = this.width / (this.length + 1);
      for (let i = 0; i < this.code.length; i++) {
        ctx.font = `${this.fontSize}px ${this.fontFamily}`;
        ctx.fillStyle = this.randomColor(50, 160);
        ctx.textBaseline = 'middle';
        const x = charWidth * (i + 0.5);
        const y = this.height / 2 + Math.random() * 10 - 5;
        const rotate = (Math.random() - 0.5) * 0.5;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotate);
        ctx.fillText(this.code[i], 0, 0);
        ctx.restore();
      }

      // Draw lines
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = this.randomColor(100, 200);
        ctx.beginPath();
        ctx.moveTo(Math.random() * this.width, Math.random() * this.height);
        ctx.lineTo(Math.random() * this.width, Math.random() * this.height);
        ctx.stroke();
      }

      // Draw dots
      for (let i = 0; i < 30; i++) {
        ctx.fillStyle = this.randomColor(100, 200);
        ctx.beginPath();
        ctx.arc(Math.random() * this.width, Math.random() * this.height, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    validate(input) {
      return input.toLowerCase() === this.code.toLowerCase();
    },
    getCode() {
      return this.code;
    }
  },
  render(h) {
    return h('div', { class: 'w-captcha' }, [
      h('canvas', {
        ref: 'canvas',
        attrs: { width: this.width, height: this.height },
        style: { cursor: 'pointer' },
        on: this.refreshOnClick ? { click: this.refresh } : {}
      })
    ]);
  }
};

WCaptcha.install = function(Vue) { Vue.component(WCaptcha.name, WCaptcha); };
export default WCaptcha;
