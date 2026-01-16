/**
 * Progress 进度条组件
 */

const WProgress = {
  name: 'WProgress',

  props: {
    percentage: {
      type: Number,
      default: 0,
      validator: v => v >= 0 && v <= 100
    },
    type: {
      type: String,
      default: 'line',
      validator: v => ['line', 'circle', 'dashboard'].includes(v)
    },
    strokeWidth: {
      type: Number,
      default: 6
    },
    textInside: Boolean,
    status: {
      type: String,
      validator: v => ['success', 'warning', 'exception'].includes(v)
    },
    color: [String, Array, Function],
    width: {
      type: Number,
      default: 126
    },
    showText: {
      type: Boolean,
      default: true
    },
    strokeLinecap: {
      type: String,
      default: 'round'
    },
    format: Function
  },

  computed: {
    barStyle() {
      return {
        width: `${this.percentage}%`,
        backgroundColor: this.getCurrentColor()
      };
    },

    relativeStrokeWidth() {
      return (this.strokeWidth / this.width * 100).toFixed(1);
    },

    radius() {
      if (this.type === 'circle' || this.type === 'dashboard') {
        return (50 - parseFloat(this.relativeStrokeWidth) / 2);
      }
      return 0;
    },

    trackPath() {
      const r = this.radius;
      const isDashboard = this.type === 'dashboard';
      return `
        M 50 50
        m 0 ${isDashboard ? '' : '-'}${r}
        a ${r} ${r} 0 1 1 0 ${isDashboard ? '-' : ''}${r * 2}
        a ${r} ${r} 0 1 1 0 ${isDashboard ? '' : '-'}${r * 2}
      `;
    },

    perimeter() {
      return 2 * Math.PI * this.radius;
    },

    rate() {
      return this.type === 'dashboard' ? 0.75 : 1;
    },

    strokeDashoffset() {
      const offset = -1 * this.perimeter * (1 - this.rate) / 2;
      return `${offset}px`;
    },

    trailPathStyle() {
      return {
        strokeDasharray: `${this.perimeter * this.rate}px, ${this.perimeter}px`,
        strokeDashoffset: this.strokeDashoffset
      };
    },

    circlePathStyle() {
      return {
        strokeDasharray: `${this.perimeter * this.rate * (this.percentage / 100)}px, ${this.perimeter}px`,
        strokeDashoffset: this.strokeDashoffset,
        transition: 'stroke-dasharray 0.6s ease 0s, stroke 0.6s ease'
      };
    },

    stroke() {
      if (this.status) {
        const statusColors = {
          success: '#67c23a',
          warning: '#e6a23c',
          exception: '#f56c6c'
        };
        return statusColors[this.status];
      }
      return this.getCurrentColor();
    },

    progressText() {
      if (this.format) {
        return this.format(this.percentage);
      }
      return `${this.percentage}%`;
    },

    iconClass() {
      if (this.status === 'success') return '✓';
      if (this.status === 'exception') return '×';
      if (this.status === 'warning') return '!';
      return '';
    }
  },

  methods: {
    getCurrentColor() {
      if (typeof this.color === 'function') {
        return this.color(this.percentage);
      }
      if (typeof this.color === 'string') {
        return this.color;
      }
      if (Array.isArray(this.color)) {
        const sorted = [...this.color].sort((a, b) => a.percentage - b.percentage);
        for (const item of sorted) {
          if (this.percentage <= item.percentage) {
            return item.color;
          }
        }
        return sorted[sorted.length - 1].color;
      }
      return '#409eff';
    }
  },

  render(h) {
    if (this.type === 'line') {
      return h('div', {
        class: ['w-progress', 'w-progress--line', { [`is-${this.status}`]: this.status }]
      }, [
        h('div', { class: 'w-progress-bar' }, [
          h('div', {
            class: 'w-progress-bar__outer',
            style: { height: `${this.strokeWidth}px` }
          }, [
            h('div', {
              class: 'w-progress-bar__inner',
              style: this.barStyle
            }, [
              this.showText && this.textInside ? h('div', {
                class: 'w-progress-bar__innerText'
              }, this.progressText) : null
            ])
          ])
        ]),
        this.showText && !this.textInside ? h('div', {
          class: 'w-progress__text',
          style: { fontSize: `${12 + this.strokeWidth * 0.4}px` }
        }, this.status ? this.iconClass : this.progressText) : null
      ]);
    }

    // circle / dashboard
    return h('div', {
      class: ['w-progress', `w-progress--${this.type}`, { [`is-${this.status}`]: this.status }],
      style: { width: `${this.width}px`, height: `${this.width}px` }
    }, [
      h('svg', { attrs: { viewBox: '0 0 100 100' } }, [
        h('path', {
          class: 'w-progress-circle__track',
          attrs: {
            d: this.trackPath,
            fill: 'none',
            stroke: '#e5e9f2',
            'stroke-width': this.relativeStrokeWidth
          },
          style: this.trailPathStyle
        }),
        h('path', {
          class: 'w-progress-circle__path',
          attrs: {
            d: this.trackPath,
            fill: 'none',
            stroke: this.stroke,
            'stroke-width': this.percentage ? this.relativeStrokeWidth : 0,
            'stroke-linecap': this.strokeLinecap
          },
          style: this.circlePathStyle
        })
      ]),
      this.showText ? h('div', { class: 'w-progress__text' }, [
        this.$slots.default || (this.status ? this.iconClass : this.progressText)
      ]) : null
    ]);
  }
};

WProgress.install = function(Vue) {
  Vue.component(WProgress.name, WProgress);
};

export default WProgress;
