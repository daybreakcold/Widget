/**
 * Rate 评分组件
 */

const WRate = {
  name: 'WRate',

  props: {
    value: {
      type: Number,
      default: 0
    },
    max: {
      type: Number,
      default: 5
    },
    disabled: Boolean,
    allowHalf: Boolean,
    showText: Boolean,
    showScore: Boolean,
    textColor: {
      type: String,
      default: '#1f2d3d'
    },
    texts: {
      type: Array,
      default: () => ['极差', '失望', '一般', '满意', '惊喜']
    },
    colors: {
      type: [Array, Object],
      default: () => ['#F7BA2A', '#F7BA2A', '#F7BA2A']
    },
    voidColor: {
      type: String,
      default: '#C6D1DE'
    },
    disabledVoidColor: {
      type: String,
      default: '#EFF2F7'
    },
    iconClasses: {
      type: [Array, Object],
      default: () => ['★', '★', '★']
    },
    voidIconClass: {
      type: String,
      default: '☆'
    },
    disabledVoidIconClass: {
      type: String,
      default: '☆'
    },
    scoreTemplate: {
      type: String,
      default: '{value}'
    }
  },

  data() {
    return {
      hoverIndex: -1,
      currentValue: this.value
    };
  },

  computed: {
    classes() {
      return [
        'w-rate',
        {
          'is-disabled': this.disabled
        }
      ];
    },

    text() {
      if (this.showScore) {
        return this.scoreTemplate.replace('{value}', this.currentValue.toFixed(1));
      }
      if (this.showText && this.texts.length) {
        return this.texts[Math.ceil(this.currentValue) - 1];
      }
      return '';
    },

    activeColor() {
      if (Array.isArray(this.colors)) {
        const index = Math.ceil(this.currentValue) - 1;
        return this.colors[Math.min(index, this.colors.length - 1)];
      }
      return this.colors[this.currentValue] || this.colors[Math.ceil(this.currentValue)];
    }
  },

  watch: {
    value(val) {
      this.currentValue = val;
    }
  },

  methods: {
    getIconStyle(index) {
      const isActive = index <= this.currentValue;
      const isHalf = this.allowHalf &&
        index === Math.ceil(this.currentValue) &&
        this.currentValue % 1 !== 0;

      return {
        color: isActive ? this.activeColor : (this.disabled ? this.disabledVoidColor : this.voidColor)
      };
    },

    getIcon(index) {
      const isActive = index <= Math.ceil(this.currentValue);
      if (isActive) {
        if (Array.isArray(this.iconClasses)) {
          return this.iconClasses[Math.min(index - 1, this.iconClasses.length - 1)];
        }
        return this.iconClasses;
      }
      return this.disabled ? this.disabledVoidIconClass : this.voidIconClass;
    },

    selectValue(index) {
      if (this.disabled) return;
      this.currentValue = index;
      this.$emit('input', index);
      this.$emit('change', index);
    },

    setCurrentValue(index, event) {
      if (this.disabled) return;

      if (this.allowHalf) {
        const target = event.target;
        const rect = target.getBoundingClientRect();
        const isHalf = (event.clientX - rect.left) < rect.width / 2;
        this.currentValue = isHalf ? index - 0.5 : index;
      } else {
        this.currentValue = index;
      }
      this.hoverIndex = index;
    },

    resetCurrentValue() {
      if (this.disabled) return;
      this.currentValue = this.value;
      this.hoverIndex = -1;
    }
  },

  render(h) {
    const items = [];

    for (let i = 1; i <= this.max; i++) {
      const isHalf = this.allowHalf &&
        i === Math.ceil(this.currentValue) &&
        this.currentValue % 1 !== 0;

      items.push(h('span', {
        key: i,
        class: ['w-rate__item', { 'is-half': isHalf }],
        style: this.getIconStyle(i),
        on: {
          mousemove: e => this.setCurrentValue(i, e),
          mouseleave: this.resetCurrentValue,
          click: () => this.selectValue(this.currentValue)
        }
      }, [
        h('span', { class: 'w-rate__icon' }, this.getIcon(i)),
        isHalf ? h('span', {
          class: 'w-rate__decimal',
          style: { color: this.activeColor }
        }, this.getIcon(i)) : null
      ]));
    }

    return h('div', { class: this.classes }, [
      ...items,
      this.showText || this.showScore ? h('span', {
        class: 'w-rate__text',
        style: { color: this.textColor }
      }, this.text) : null
    ]);
  }
};

WRate.install = function(Vue) {
  Vue.component(WRate.name, WRate);
};

export default WRate;
