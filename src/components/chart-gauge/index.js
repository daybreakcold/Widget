/**
 * ChartGauge 仪表盘组件
 */

const WChartGauge = {
  name: 'WChartGauge',
  props: {
    value: { type: Number, default: 0 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    width: { type: [String, Number], default: 200 },
    height: { type: [String, Number], default: 200 },
    startAngle: { type: Number, default: -225 },
    endAngle: { type: Number, default: 45 },
    colors: { type: Array, default: () => [{ offset: 0, color: '#67c23a' }, { offset: 0.5, color: '#e6a23c' }, { offset: 1, color: '#f56c6c' }] },
    trackColor: { type: String, default: '#e4e7ed' },
    pointerColor: { type: String, default: '#303133' },
    showValue: { type: Boolean, default: true },
    title: String,
    unit: String,
    lineWidth: { type: Number, default: 20 }
  },
  computed: {
    canvasWidth() { return typeof this.width === 'number' ? this.width : 200; },
    canvasHeight() { return typeof this.height === 'number' ? this.height : 200; },
    centerX() { return this.canvasWidth / 2; },
    centerY() { return this.canvasHeight / 2; },
    radius() { return Math.min(this.centerX, this.centerY) - this.lineWidth; },
    percentage() { return (this.value - this.min) / (this.max - this.min); },
    currentAngle() {
      const range = this.endAngle - this.startAngle;
      return this.startAngle + range * this.percentage;
    }
  },
  mounted() { this.draw(); },
  watch: { value() { this.draw(); } },
  methods: {
    degToRad(deg) { return (deg * Math.PI) / 180; },
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

      this.drawTrack(ctx);
      this.drawProgress(ctx);
      this.drawPointer(ctx);
      this.drawCenter(ctx);
      this.drawText(ctx);
    },
    drawTrack(ctx) {
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, this.radius, this.degToRad(this.startAngle), this.degToRad(this.endAngle));
      ctx.strokeStyle = this.trackColor;
      ctx.lineWidth = this.lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    },
    drawProgress(ctx) {
      const gradient = ctx.createLinearGradient(0, 0, this.canvasWidth, 0);
      this.colors.forEach(c => gradient.addColorStop(c.offset, c.color));

      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, this.radius, this.degToRad(this.startAngle), this.degToRad(this.currentAngle));
      ctx.strokeStyle = gradient;
      ctx.lineWidth = this.lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    },
    drawPointer(ctx) {
      const angle = this.degToRad(this.currentAngle);
      const pointerLength = this.radius - 10;
      const endX = this.centerX + Math.cos(angle) * pointerLength;
      const endY = this.centerY + Math.sin(angle) * pointerLength;

      ctx.beginPath();
      ctx.moveTo(this.centerX, this.centerY);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = this.pointerColor;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    },
    drawCenter(ctx) {
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, 8, 0, Math.PI * 2);
      ctx.fillStyle = this.pointerColor;
      ctx.fill();
    },
    drawText(ctx) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (this.showValue) {
        ctx.font = 'bold 24px sans-serif';
        ctx.fillStyle = '#303133';
        ctx.fillText(this.value + (this.unit || ''), this.centerX, this.centerY + 35);
      }

      if (this.title) {
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#909399';
        ctx.fillText(this.title, this.centerX, this.centerY + 55);
      }
    }
  },
  render(h) {
    return h('div', { class: 'w-chart-gauge' }, [
      h('canvas', { ref: 'canvas', attrs: { width: this.canvasWidth, height: this.canvasHeight } })
    ]);
  }
};

WChartGauge.install = function(Vue) { Vue.component(WChartGauge.name, WChartGauge); };
export default WChartGauge;
