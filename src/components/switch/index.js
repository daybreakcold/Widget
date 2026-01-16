/**
 * Switch 开关组件
 */

const WSwitch = {
  name: 'WSwitch',

  props: {
    value: {
      type: [Boolean, String, Number],
      default: false
    },
    disabled: Boolean,
    loading: Boolean,
    width: {
      type: Number,
      default: 40
    },
    activeIcon: String,
    inactiveIcon: String,
    activeText: String,
    inactiveText: String,
    activeValue: {
      type: [Boolean, String, Number],
      default: true
    },
    inactiveValue: {
      type: [Boolean, String, Number],
      default: false
    },
    activeColor: {
      type: String,
      default: '#1890ff'
    },
    inactiveColor: {
      type: String,
      default: '#dcdfe6'
    },
    name: String
  },

  computed: {
    isChecked() {
      return this.value === this.activeValue;
    },

    classes() {
      return [
        'w-switch',
        {
          'is-checked': this.isChecked,
          'is-disabled': this.disabled,
          'is-loading': this.loading
        }
      ];
    },

    coreStyle() {
      return {
        width: this.width + 'px',
        backgroundColor: this.isChecked ? this.activeColor : this.inactiveColor
      };
    }
  },

  methods: {
    handleClick() {
      if (this.disabled || this.loading) return;

      const newVal = this.isChecked ? this.inactiveValue : this.activeValue;
      this.$emit('input', newVal);
      this.$emit('change', newVal);
    },

    focus() {
      this.$refs.input.focus();
    }
  },

  render(h) {
    const children = [];

    // 左侧文字
    if (this.inactiveText || this.inactiveIcon) {
      children.push(h('span', {
        class: ['w-switch__label', 'w-switch__label--left', { 'is-active': !this.isChecked }]
      }, [
        this.inactiveIcon ? h('i', { class: this.inactiveIcon }) : null,
        this.inactiveText && !this.inactiveIcon ? h('span', this.inactiveText) : null
      ]));
    }

    // 开关核心
    children.push(h('span', {
      ref: 'core',
      class: 'w-switch__core',
      style: this.coreStyle
    }, [
      this.loading ? h('span', { class: 'w-switch__loading' }, [
        h('svg', {
          attrs: { viewBox: '0 0 1024 1024' },
          class: 'w-switch__loading-icon'
        }, [
          h('path', {
            attrs: {
              d: 'M512 64a448 448 0 1 0 448 448A448.5 448.5 0 0 0 512 64zm0 832a384 384 0 1 1 384-384 384.4 384.4 0 0 1-384 384z',
              fill: 'currentColor',
              opacity: '0.3'
            }
          }),
          h('path', {
            attrs: {
              d: 'M512 128A384 384 0 0 0 128 512h64a320 320 0 0 1 320-320z',
              fill: 'currentColor'
            }
          })
        ])
      ]) : null
    ]));

    // 右侧文字
    if (this.activeText || this.activeIcon) {
      children.push(h('span', {
        class: ['w-switch__label', 'w-switch__label--right', { 'is-active': this.isChecked }]
      }, [
        this.activeIcon ? h('i', { class: this.activeIcon }) : null,
        this.activeText && !this.activeIcon ? h('span', this.activeText) : null
      ]));
    }

    // 隐藏的 input
    children.push(h('input', {
      ref: 'input',
      class: 'w-switch__input',
      attrs: {
        type: 'checkbox',
        name: this.name,
        disabled: this.disabled
      },
      domProps: {
        checked: this.isChecked
      },
      on: {
        change: this.handleClick
      }
    }));

    return h('div', {
      class: this.classes,
      attrs: {
        role: 'switch',
        'aria-checked': this.isChecked
      },
      on: {
        click: this.handleClick
      }
    }, children);
  }
};

WSwitch.install = function(Vue) {
  Vue.component(WSwitch.name, WSwitch);
};

export default WSwitch;
