/**
 * ChartLine 折线图组件
 */

const WChartLine = {
  name: 'WChartLine',
  props: {
    data: { type: Array, default: () => [] },
    labels: { type: Array, default: () => [] },
    width: { type: [String, Number], default: '100%' },
    height: { type: [String, Number], default: 300 },
    colors: { type: Array, default: () => ['#409eff', '#67c23a', '#e6a23c', '#f56c6c'] },
    showGrid: { type: Boolean, default: true },
    showArea: Boolean,
    smooth: Boolean,
    showPoints: { type: Boolean, default: true },
    pointRadius: { type: Number, default: 4 },
    lineWidth: { type: Number, default: 2 },
    padding: { type: Object, default: () => ({ top: 20, right: 20, bottom: 30, left: 40 }) }
  },
  computed: {
    canvasWidth() { return typeof this.width === 'number' ? this.width : parseInt(this.width); },
    canvasHeight() { return typeof this.height === 'number' ? this.height : parseInt(this.height); },
    chartWidth() { return this.canvasWidth - this.padding.left - this.padding.right; },
    chartHeight() { return this.canvasHeight - this.padding.top - this.padding.bottom; },
    maxValue() { return Math.max(...this.data.flat()) * 1.1; },
    minValue() { return Math.min(0, ...this.data.flat()); }
  },
  mounted() { this.draw(); },
  watch: { data: { deep: true, handler() { this.draw(); } } },
  methods: {
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

      if (this.showGrid) this.drawGrid(ctx);
      this.drawAxis(ctx);
      this.drawLabels(ctx);

      this.data.forEach((dataset, index) => {
        const color = this.colors[index % this.colors.length];
        const points = this.getPoints(dataset);
        if (this.showArea) this.drawArea(ctx, points, color);
        this.drawLine(ctx, points, color);
        if (this.showPoints) this.drawPoints(ctx, points, color);
      });
    },
    getPoints(dataset) {
      return dataset.map((value, index) => ({
        x: this.padding.left + (index / (dataset.length - 1)) * this.chartWidth,
        y: this.padding.top + this.chartHeight - ((value - this.minValue) / (this.maxValue - this.minValue)) * this.chartHeight
      }));
    },
    drawGrid(ctx) {
      ctx.strokeStyle = '#eee';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const y = this.padding.top + (i / 5) * this.chartHeight;
        ctx.beginPath();
        ctx.moveTo(this.padding.left, y);
        ctx.lineTo(this.padding.left + this.chartWidth, y);
        ctx.stroke();
      }
    },
    drawAxis(ctx) {
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.padding.left, this.padding.top);
      ctx.lineTo(this.padding.left, this.padding.top + this.chartHeight);
      ctx.lineTo(this.padding.left + this.chartWidth, this.padding.top + this.chartHeight);
      ctx.stroke();
    },
    drawLabels(ctx) {
      ctx.fillStyle = '#666';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      this.labels.forEach((label, index) => {
        const x = this.padding.left + (index / (this.labels.length - 1)) * this.chartWidth;
        ctx.fillText(label, x, this.canvasHeight - 10);
      });
    },
    drawLine(ctx, points, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = this.lineWidth;
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else if (this.smooth && index > 0) {
          const prev = points[index - 1];
          const cpx = (prev.x + point.x) / 2;
          ctx.bezierCurveTo(cpx, prev.y, cpx, point.y, point.x, point.y);
        } else ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    },
    drawArea(ctx, points, color) {
      ctx.fillStyle = color + '33';
      ctx.beginPath();
      ctx.moveTo(points[0].x, this.padding.top + this.chartHeight);
      points.forEach((point, index) => {
        if (this.smooth && index > 0) {
          const prev = points[index - 1];
          const cpx = (prev.x + point.x) / 2;
          ctx.bezierCurveTo(cpx, prev.y, cpx, point.y, point.x, point.y);
        } else ctx.lineTo(point.x, point.y);
      });
      ctx.lineTo(points[points.length - 1].x, this.padding.top + this.chartHeight);
      ctx.closePath();
      ctx.fill();
    },
    drawPoints(ctx, points, color) {
      ctx.fillStyle = color;
      points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, this.pointRadius, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  },
  render(h) {
    return h('div', { class: 'w-chart-line' }, [
      h('canvas', { ref: 'canvas', attrs: { width: this.canvasWidth, height: this.canvasHeight } })
    ]);
  }
};

WChartLine.install = function(Vue) { Vue.component(WChartLine.name, WChartLine); };
export default WChartLine;
