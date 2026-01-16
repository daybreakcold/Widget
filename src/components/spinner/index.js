/**
 * Spinner 加载动画组件
 */

const WSpinner = {
  name: 'WSpinner',
  props: {
    size: { type: [String, Number], default: 40 },
    color: { type: String, default: '#409eff' },
    type: { type: String, default: 'circle', validator: v => ['circle', 'dots', 'bars', 'pulse', 'ring'].includes(v) },
    text: String,
    textColor: String,
    textSize: { type: [String, Number], default: 14 }
  },
  computed: {
    sizeValue() {
      return typeof this.size === 'number' ? this.size + 'px' : this.size;
    },
    spinnerStyle() {
      return { width: this.sizeValue, height: this.sizeValue };
    },
    textStyle() {
      return {
        color: this.textColor || this.color,
        fontSize: typeof this.textSize === 'number' ? this.textSize + 'px' : this.textSize
      };
    }
  },
  methods: {
    renderCircle(h) {
      return h('svg', { class: 'w-spinner__circle', style: this.spinnerStyle, attrs: { viewBox: '0 0 50 50' } }, [
        h('circle', {
          class: 'w-spinner__circle-path',
          style: { stroke: this.color },
          attrs: { cx: '25', cy: '25', r: '20', fill: 'none', strokeWidth: '4' }
        })
      ]);
    },
    renderDots(h) {
      return h('div', { class: 'w-spinner__dots', style: this.spinnerStyle },
        [0, 1, 2].map(i => h('span', {
          class: 'w-spinner__dot',
          style: { backgroundColor: this.color, animationDelay: `${i * 0.15}s` },
          key: i
        }))
      );
    },
    renderBars(h) {
      return h('div', { class: 'w-spinner__bars', style: this.spinnerStyle },
        [0, 1, 2, 3, 4].map(i => h('span', {
          class: 'w-spinner__bar',
          style: { backgroundColor: this.color, animationDelay: `${i * 0.1}s` },
          key: i
        }))
      );
    },
    renderPulse(h) {
      return h('div', { class: 'w-spinner__pulse', style: { ...this.spinnerStyle, borderColor: this.color } });
    },
    renderRing(h) {
      return h('div', { class: 'w-spinner__ring', style: { ...this.spinnerStyle, borderTopColor: this.color } });
    }
  },
  render(h) {
    const spinnerMap = {
      circle: this.renderCircle,
      dots: this.renderDots,
      bars: this.renderBars,
      pulse: this.renderPulse,
      ring: this.renderRing
    };

    const spinner = spinnerMap[this.type](h);
    const text = this.text ? h('span', { class: 'w-spinner__text', style: this.textStyle }, this.text) : null;

    return h('div', { class: 'w-spinner' }, [spinner, text]);
  }
};

WSpinner.install = function(Vue) { Vue.component(WSpinner.name, WSpinner); };
export default WSpinner;
