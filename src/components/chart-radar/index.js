/**
 * ChartRadar 雷达图组件
 */

const WChartRadar = {
  name: 'WChartRadar',
  props: {
    data: { type: Array, default: () => [] },
    labels: { type: Array, default: () => [] },
    width: { type: [String, Number], default: 300 },
    height: { type: [String, Number], default: 300 },
    colors: { type: Array, default: () => ['#409eff', '#67c23a'] },
    maxValue: { type: Number, default: 100 },
    levels: { type: Number, default: 5 },
    showLabels: { type: Boolean, default: true },
    fillOpacity: { type: Number, default: 0.3 }
  },
  computed: {
    canvasWidth() { return typeof this.width === 'number' ? this.width : 300; },
    canvasHeight() { return typeof this.height === 'number' ? this.height : 300; },
    centerX() { return this.canvasWidth / 2; },
    centerY() { return this.canvasHeight / 2; },
    radius() { return Math.min(this.centerX, this.centerY) - 40; },
    angleStep() { return (Math.PI * 2) / this.labels.length; }
  },
  mounted() { this.draw(); },
  watch: { data: { deep: true, handler() { this.draw(); } } },
  methods: {
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

      this.drawGrid(ctx);
      this.drawAxes(ctx);
      this.drawLabels(ctx);
      this.data.forEach((dataset, index) => {
        this.drawData(ctx, dataset, this.colors[index % this.colors.length]);
      });
    },
    drawGrid(ctx) {
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 1;
      for (let level = 1; level <= this.levels; level++) {
        const levelRadius = (level / this.levels) * this.radius;
        ctx.beginPath();
        for (let i = 0; i <= this.labels.length; i++) {
          const angle = i * this.angleStep - Math.PI / 2;
          const x = this.centerX + Math.cos(angle) * levelRadius;
          const y = this.centerY + Math.sin(angle) * levelRadius;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    },
    drawAxes(ctx) {
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 1;
      this.labels.forEach((_, index) => {
        const angle = index * this.angleStep - Math.PI / 2;
        const x = this.centerX + Math.cos(angle) * this.radius;
        const y = this.centerY + Math.sin(angle) * this.radius;
        ctx.beginPath();
        ctx.moveTo(this.centerX, this.centerY);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
    },
    drawLabels(ctx) {
      if (!this.showLabels) return;
      ctx.fillStyle = '#333';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      this.labels.forEach((label, index) => {
        const angle = index * this.angleStep - Math.PI / 2;
        const x = this.centerX + Math.cos(angle) * (this.radius + 20);
        const y = this.centerY + Math.sin(angle) * (this.radius + 20);
        ctx.fillText(label, x, y);
      });
    },
    drawData(ctx, dataset, color) {
      ctx.beginPath();
      dataset.forEach((value, index) => {
        const angle = index * this.angleStep - Math.PI / 2;
        const r = (value / this.maxValue) * this.radius;
        const x = this.centerX + Math.cos(angle) * r;
        const y = this.centerY + Math.sin(angle) * r;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = color + Math.round(this.fillOpacity * 255).toString(16).padStart(2, '0');
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw points
      dataset.forEach((value, index) => {
        const angle = index * this.angleStep - Math.PI / 2;
        const r = (value / this.maxValue) * this.radius;
        const x = this.centerX + Math.cos(angle) * r;
        const y = this.centerY + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });
    }
  },
  render(h) {
    return h('div', { class: 'w-chart-radar' }, [
      h('canvas', { ref: 'canvas', attrs: { width: this.canvasWidth, height: this.canvasHeight } })
    ]);
  }
};

WChartRadar.install = function(Vue) { Vue.component(WChartRadar.name, WChartRadar); };
export default WChartRadar;
