/**
 * ChartBar 柱状图组件
 */

const WChartBar = {
  name: 'WChartBar',
  props: {
    data: { type: Array, default: () => [] },
    labels: { type: Array, default: () => [] },
    width: { type: [String, Number], default: '100%' },
    height: { type: [String, Number], default: 300 },
    colors: { type: Array, default: () => ['#409eff', '#67c23a', '#e6a23c', '#f56c6c'] },
    showGrid: { type: Boolean, default: true },
    horizontal: Boolean,
    stacked: Boolean,
    barWidth: { type: Number, default: 0.6 },
    padding: { type: Object, default: () => ({ top: 20, right: 20, bottom: 30, left: 50 }) }
  },
  computed: {
    canvasWidth() { return typeof this.width === 'number' ? this.width : 400; },
    canvasHeight() { return typeof this.height === 'number' ? this.height : 300; },
    chartWidth() { return this.canvasWidth - this.padding.left - this.padding.right; },
    chartHeight() { return this.canvasHeight - this.padding.top - this.padding.bottom; },
    maxValue() {
      if (this.stacked) return Math.max(...this.data[0].map((_, i) => this.data.reduce((sum, d) => sum + d[i], 0))) * 1.1;
      return Math.max(...this.data.flat()) * 1.1;
    }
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
      this.drawBars(ctx);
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

        const value = ((5 - i) / 5 * this.maxValue).toFixed(0);
        ctx.fillStyle = '#666';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(value, this.padding.left - 5, y + 4);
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
      const count = this.labels.length;
      const barGroupWidth = this.chartWidth / count;
      this.labels.forEach((label, index) => {
        const x = this.padding.left + barGroupWidth * (index + 0.5);
        ctx.fillText(label, x, this.canvasHeight - 10);
      });
    },
    drawBars(ctx) {
      const count = this.data[0].length;
      const barGroupWidth = this.chartWidth / count;
      const barActualWidth = barGroupWidth * this.barWidth / (this.stacked ? 1 : this.data.length);
      const groupOffset = barGroupWidth * (1 - this.barWidth) / 2;

      this.data.forEach((dataset, datasetIndex) => {
        const color = this.colors[datasetIndex % this.colors.length];
        ctx.fillStyle = color;

        dataset.forEach((value, index) => {
          const barHeight = (value / this.maxValue) * this.chartHeight;
          let x, y;

          if (this.stacked) {
            const prevSum = this.data.slice(0, datasetIndex).reduce((sum, d) => sum + d[index], 0);
            const prevHeight = (prevSum / this.maxValue) * this.chartHeight;
            x = this.padding.left + barGroupWidth * index + groupOffset;
            y = this.padding.top + this.chartHeight - prevHeight - barHeight;
          } else {
            x = this.padding.left + barGroupWidth * index + groupOffset + barActualWidth * datasetIndex;
            y = this.padding.top + this.chartHeight - barHeight;
          }

          ctx.fillRect(x, y, barActualWidth, barHeight);
        });
      });
    }
  },
  render(h) {
    return h('div', { class: 'w-chart-bar' }, [
      h('canvas', { ref: 'canvas', attrs: { width: this.canvasWidth, height: this.canvasHeight } })
    ]);
  }
};

WChartBar.install = function(Vue) { Vue.component(WChartBar.name, WChartBar); };
export default WChartBar;
