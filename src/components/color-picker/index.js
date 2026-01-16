/**
 * ColorPicker 颜色选择器组件
 */

const WColorPicker = {
  name: 'WColorPicker',

  props: {
    value: String,
    disabled: Boolean,
    size: {
      type: String,
      default: 'default'
    },
    showAlpha: Boolean,
    colorFormat: {
      type: String,
      validator: v => ['hex', 'rgb', 'hsl'].includes(v)
    },
    predefine: Array,
    popperClass: String
  },

  data() {
    return {
      showPicker: false,
      currentColor: this.value || '#409EFF',
      hue: 0,
      saturation: 100,
      lightness: 50,
      alpha: 100
    };
  },

  computed: {
    displayedColor() {
      if (!this.value && !this.showPicker) {
        return 'transparent';
      }
      return this.currentColor;
    },

    classes() {
      return [
        'w-color-picker',
        `w-color-picker--${this.size}`,
        {
          'is-disabled': this.disabled
        }
      ];
    }
  },

  watch: {
    value(val) {
      if (val !== this.currentColor) {
        this.currentColor = val;
        this.parseColor(val);
      }
    }
  },

  mounted() {
    if (this.value) {
      this.parseColor(this.value);
    }
  },

  methods: {
    togglePicker() {
      if (this.disabled) return;
      this.showPicker = !this.showPicker;
    },

    hidePicker() {
      this.showPicker = false;
    },

    parseColor(color) {
      if (!color) return;

      // 简单解析 hex 颜色
      if (color.startsWith('#')) {
        const hex = color.slice(1);
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const hsl = this.rgbToHsl(r, g, b);
        this.hue = hsl.h;
        this.saturation = hsl.s;
        this.lightness = hsl.l;
      }
    },

    rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;

      if (max === min) {
        h = s = 0;
      } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
          case g: h = ((b - r) / d + 2) / 6; break;
          case b: h = ((r - g) / d + 4) / 6; break;
        }
      }

      return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
      };
    },

    hslToHex(h, s, l) {
      s /= 100; l /= 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
      const m = l - c / 2;
      let r, g, b;

      if (h < 60) { r = c; g = x; b = 0; }
      else if (h < 120) { r = x; g = c; b = 0; }
      else if (h < 180) { r = 0; g = c; b = x; }
      else if (h < 240) { r = 0; g = x; b = c; }
      else if (h < 300) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }

      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);

      return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    },

    updateColor() {
      this.currentColor = this.hslToHex(this.hue, this.saturation, this.lightness);
    },

    handleHueChange(event) {
      const rect = event.target.getBoundingClientRect();
      const x = event.clientX - rect.left;
      this.hue = Math.round((x / rect.width) * 360);
      this.updateColor();
    },

    handleSVChange(event) {
      const rect = event.target.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      this.saturation = Math.round((x / rect.width) * 100);
      this.lightness = Math.round(100 - (y / rect.height) * 100);
      this.updateColor();
    },

    handleAlphaChange(event) {
      const rect = event.target.getBoundingClientRect();
      const x = event.clientX - rect.left;
      this.alpha = Math.round((x / rect.width) * 100);
    },

    selectPredefine(color) {
      this.currentColor = color;
      this.parseColor(color);
    },

    confirmColor() {
      this.$emit('input', this.currentColor);
      this.$emit('change', this.currentColor);
      this.hidePicker();
    },

    clearColor() {
      this.$emit('input', '');
      this.$emit('change', '');
      this.hidePicker();
    }
  },

  render(h) {
    const trigger = h('div', {
      class: 'w-color-picker__trigger',
      on: { click: this.togglePicker }
    }, [
      h('span', {
        class: 'w-color-picker__color',
        style: { backgroundColor: this.displayedColor }
      }),
      h('span', { class: 'w-color-picker__icon' }, '▼')
    ]);

    const dropdown = this.showPicker ? h('div', {
      class: ['w-color-picker__dropdown', this.popperClass]
    }, [
      // SV 面板
      h('div', {
        class: 'w-color-picker__panel',
        style: { backgroundColor: `hsl(${this.hue}, 100%, 50%)` },
        on: { click: this.handleSVChange }
      }, [
        h('div', { class: 'w-color-picker__white' }),
        h('div', { class: 'w-color-picker__black' }),
        h('div', {
          class: 'w-color-picker__cursor',
          style: {
            left: `${this.saturation}%`,
            top: `${100 - this.lightness}%`
          }
        })
      ]),

      // Hue 滑块
      h('div', {
        class: 'w-color-picker__hue',
        on: { click: this.handleHueChange }
      }, [
        h('div', {
          class: 'w-color-picker__hue-thumb',
          style: { left: `${(this.hue / 360) * 100}%` }
        })
      ]),

      // Alpha 滑块
      this.showAlpha ? h('div', {
        class: 'w-color-picker__alpha',
        on: { click: this.handleAlphaChange }
      }, [
        h('div', {
          class: 'w-color-picker__alpha-bar',
          style: {
            background: `linear-gradient(to right, transparent, ${this.currentColor})`
          }
        }),
        h('div', {
          class: 'w-color-picker__alpha-thumb',
          style: { left: `${this.alpha}%` }
        })
      ]) : null,

      // 预设颜色
      this.predefine && this.predefine.length ? h('div', {
        class: 'w-color-picker__predefine'
      }, this.predefine.map(color =>
        h('div', {
          key: color,
          class: 'w-color-picker__predefine-color',
          style: { backgroundColor: color },
          on: { click: () => this.selectPredefine(color) }
        })
      )) : null,

      // 底部操作栏
      h('div', { class: 'w-color-picker__footer' }, [
        h('span', { class: 'w-color-picker__value' }, this.currentColor),
        h('button', {
          class: 'w-color-picker__btn w-color-picker__btn--clear',
          on: { click: this.clearColor }
        }, '清空'),
        h('button', {
          class: 'w-color-picker__btn w-color-picker__btn--confirm',
          on: { click: this.confirmColor }
        }, '确定')
      ])
    ]) : null;

    return h('div', {
      class: this.classes,
      directives: [{
        name: 'click-outside',
        value: this.hidePicker
      }]
    }, [trigger, dropdown]);
  }
};

WColorPicker.install = function(Vue) {
  Vue.component(WColorPicker.name, WColorPicker);
};

export default WColorPicker;
