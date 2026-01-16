/**
 * ChartPie 饼图组件
 */

const WChartPie = {
  name: 'WChartPie',
  props: {
    data: { type: Array, default: () => [] },
    labels: { type: Array, default: () => [] },
    width: { type: [String, Number], default: 300 },
    height: { type: [String, Number], default: 300 },
    colors: { type: Array, default: () => ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#00d4ff', '#ff6b6b', '#54a0ff'] },
    showLabels: { type: Boolean, default: true },
    donut: Boolean,
    donutRatio: { type: Number, default: 0.6 },
    showLegend: { type: Boolean, default: true }
  },
  computed: {
    canvasWidth() { return typeof this.width === 'number' ? this.width : 300; },
    canvasHeight() { return typeof this.height === 'number' ? this.height : 300; },
    total() { return this.data.reduce((sum, val) => sum + val, 0); },
    centerX() { return this.canvasWidth / 2; },
    centerY() { return this.canvasHeight / 2; },
    radius() { return Math.min(this.centerX, this.centerY) - 40; },
    innerRadius() { return this.donut ? this.radius * this.donutRatio : 0; }
  },
  mounted() { this.draw(); },
  watch: { data: { deep: true, handler() { this.draw(); } } },
  methods: {
    draw() {
      const canvas = this.$refs.canvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);

      let startAngle = -Math.PI / 2;
      this.data.forEach((value, index) => {
        const sliceAngle = (value / this.total) * Math.PI * 2;
        const endAngle = startAngle + sliceAngle;
        const color = this.colors[index % this.colors.length];

        // Draw slice
        ctx.beginPath();
        ctx.moveTo(this.centerX, this.centerY);
        ctx.arc(this.centerX, this.centerY, this.radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();

        // Draw donut hole
        if (this.donut) {
          ctx.beginPath();
          ctx.moveTo(this.centerX, this.centerY);
          ctx.arc(this.centerX, this.centerY, this.innerRadius, 0, Math.PI * 2);
          ctx.closePath();
          ctx.fillStyle = '#fff';
          ctx.fill();
        }

        // Draw label
        if (this.showLabels && this.labels[index]) {
          const midAngle = startAngle + sliceAngle / 2;
          const labelRadius = this.radius * 0.7;
          const labelX = this.centerX + Math.cos(midAngle) * labelRadius;
          const labelY = this.centerY + Math.sin(midAngle) * labelRadius;

          ctx.fillStyle = '#fff';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const percent = ((value / this.total) * 100).toFixed(1) + '%';
          ctx.fillText(percent, labelX, labelY);
        }

        startAngle = endAngle;
      });
    }
  },
  render(h) {
    const canvas = h('canvas', { ref: 'canvas', attrs: { width: this.canvasWidth, height: this.canvasHeight } });

    const legend = this.showLegend ? h('div', { class: 'w-chart-pie__legend' },
      this.labels.map((label, index) =>
        h('div', { class: 'w-chart-pie__legend-item', key: index }, [
          h('span', { class: 'w-chart-pie__legend-color', style: { backgroundColor: this.colors[index % this.colors.length] } }),
          h('span', { class: 'w-chart-pie__legend-label' }, label)
        ])
      )
    ) : null;

    return h('div', { class: 'w-chart-pie' }, [canvas, legend]);
  }
};

WChartPie.install = function(Vue) { Vue.component(WChartPie.name, WChartPie); };
export default WChartPie;
