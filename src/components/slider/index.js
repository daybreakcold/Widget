/**
 * Slider 滑块组件
 */

const WSlider = {
  name: 'WSlider',

  props: {
    value: {
      type: [Number, Array],
      default: 0
    },
    min: {
      type: Number,
      default: 0
    },
    max: {
      type: Number,
      default: 100
    },
    step: {
      type: Number,
      default: 1
    },
    disabled: Boolean,
    showInput: Boolean,
    showStops: Boolean,
    showTooltip: {
      type: Boolean,
      default: true
    },
    range: Boolean,
    vertical: Boolean,
    height: String,
    marks: Object,
    formatTooltip: Function
  },

  data() {
    return {
      dragging: false,
      startX: 0,
      startY: 0,
      startPosition: 0,
      currentPosition: 0
    };
  },

  computed: {
    classes() {
      return [
        'w-slider',
        {
          'is-disabled': this.disabled,
          'is-vertical': this.vertical
        }
      ];
    },

    precision() {
      const precisions = [this.min, this.max, this.step].map(item => {
        const decimal = String(item).split('.')[1];
        return decimal ? decimal.length : 0;
      });
      return Math.max(...precisions);
    },

    runwayStyle() {
      return this.vertical ? { height: this.height } : {};
    },

    barStyle() {
      const size = `${this.currentPosition}%`;
      return this.vertical
        ? { height: size, bottom: '0' }
        : { width: size, left: '0' };
    },

    buttonStyle() {
      return this.vertical
        ? { bottom: `${this.currentPosition}%` }
        : { left: `${this.currentPosition}%` };
    },

    stops() {
      if (!this.showStops || this.min > this.max) return [];
      const stopCount = (this.max - this.min) / this.step;
      const stepWidth = 100 / stopCount;
      const result = [];
      for (let i = 1; i < stopCount; i++) {
        result.push(i * stepWidth);
      }
      return result;
    }
  },

  watch: {
    value: {
      immediate: true,
      handler(val) {
        this.setPosition(((val - this.min) / (this.max - this.min)) * 100);
      }
    }
  },

  methods: {
    setPosition(percent) {
      this.currentPosition = Math.max(0, Math.min(100, percent));
    },

    getValue(position) {
      const ratio = position / 100;
      const value = (this.max - this.min) * ratio + this.min;
      return parseFloat(value.toFixed(this.precision));
    },

    onSliderClick(event) {
      if (this.disabled || this.dragging) return;

      const rect = this.$refs.runway.getBoundingClientRect();
      let percent;

      if (this.vertical) {
        percent = ((rect.bottom - event.clientY) / rect.height) * 100;
      } else {
        percent = ((event.clientX - rect.left) / rect.width) * 100;
      }

      this.setPosition(percent);
      this.emitValue();
    },

    onButtonDown(event) {
      if (this.disabled) return;
      event.preventDefault();

      this.dragging = true;
      this.startX = event.clientX || event.touches[0].clientX;
      this.startY = event.clientY || event.touches[0].clientY;
      this.startPosition = this.currentPosition;

      window.addEventListener('mousemove', this.onDragging);
      window.addEventListener('mouseup', this.onDragEnd);
      window.addEventListener('touchmove', this.onDragging);
      window.addEventListener('touchend', this.onDragEnd);
    },

    onDragging(event) {
      if (!this.dragging) return;

      const rect = this.$refs.runway.getBoundingClientRect();
      const clientX = event.clientX || event.touches[0].clientX;
      const clientY = event.clientY || event.touches[0].clientY;

      let diff;
      if (this.vertical) {
        diff = ((this.startY - clientY) / rect.height) * 100;
      } else {
        diff = ((clientX - this.startX) / rect.width) * 100;
      }

      this.setPosition(this.startPosition + diff);
      this.emitValue();
    },

    onDragEnd() {
      this.dragging = false;
      window.removeEventListener('mousemove', this.onDragging);
      window.removeEventListener('mouseup', this.onDragEnd);
      window.removeEventListener('touchmove', this.onDragging);
      window.removeEventListener('touchend', this.onDragEnd);
    },

    emitValue() {
      const value = this.getValue(this.currentPosition);
      this.$emit('input', value);
      this.$emit('change', value);
    },

    formatValue(val) {
      return this.formatTooltip ? this.formatTooltip(val) : val;
    }
  },

  render(h) {
    const stops = this.stops.map(stop =>
      h('div', {
        class: 'w-slider__stop',
        style: this.vertical
          ? { bottom: `${stop}%` }
          : { left: `${stop}%` }
      })
    );

    return h('div', { class: this.classes }, [
      h('div', {
        ref: 'runway',
        class: 'w-slider__runway',
        style: this.runwayStyle,
        on: { click: this.onSliderClick }
      }, [
        h('div', { class: 'w-slider__bar', style: this.barStyle }),
        ...stops,
        h('div', {
          class: 'w-slider__button-wrapper',
          style: this.buttonStyle,
          on: {
            mousedown: this.onButtonDown,
            touchstart: this.onButtonDown
          }
        }, [
          h('div', {
            class: ['w-slider__button', { 'is-dragging': this.dragging }]
          }),
          this.showTooltip && this.dragging ? h('div', {
            class: 'w-slider__tooltip'
          }, this.formatValue(this.value)) : null
        ])
      ]),
      this.showInput ? h('div', { class: 'w-slider__input' }, [
        h('input', {
          attrs: { type: 'number', min: this.min, max: this.max, step: this.step },
          domProps: { value: this.value },
          on: {
            input: e => {
              const val = parseFloat(e.target.value);
              if (!isNaN(val)) {
                this.$emit('input', Math.max(this.min, Math.min(this.max, val)));
              }
            }
          }
        })
      ]) : null
    ]);
  }
};

WSlider.install = function(Vue) {
  Vue.component(WSlider.name, WSlider);
};

export default WSlider;
