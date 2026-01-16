/**
 * Radio 单选框组件
 */

const WRadio = {
  name: 'WRadio',

  props: {
    value: [String, Number, Boolean],
    label: [String, Number, Boolean],
    disabled: Boolean,
    name: String,
    size: {
      type: String,
      default: 'default'
    }
  },

  computed: {
    isGroup() {
      let parent = this.$parent;
      while (parent) {
        if (parent.$options.name === 'WRadioGroup') {
          this._radioGroup = parent;
          return true;
        }
        parent = parent.$parent;
      }
      return false;
    },

    model: {
      get() {
        return this.isGroup ? this._radioGroup.value : this.value;
      },
      set(val) {
        if (this.isGroup) {
          this._radioGroup.$emit('input', val);
        } else {
          this.$emit('input', val);
        }
      }
    },

    isChecked() {
      return this.model === this.label;
    },

    isDisabled() {
      return this.isGroup ? this._radioGroup.disabled || this.disabled : this.disabled;
    },

    classes() {
      return [
        'w-radio',
        `w-radio--${this.size}`,
        {
          'is-checked': this.isChecked,
          'is-disabled': this.isDisabled
        }
      ];
    }
  },

  methods: {
    handleChange() {
      this.model = this.label;
      this.$emit('change', this.label);
    }
  },

  render(h) {
    return h('label', { class: this.classes }, [
      h('span', { class: 'w-radio__input' }, [
        h('span', { class: 'w-radio__inner' }),
        h('input', {
          class: 'w-radio__original',
          attrs: {
            type: 'radio',
            disabled: this.isDisabled,
            name: this.name
          },
          domProps: {
            checked: this.isChecked
          },
          on: {
            change: this.handleChange
          }
        })
      ]),
      this.$slots.default || this.label ? h('span', { class: 'w-radio__label' }, this.$slots.default || this.label) : null
    ]);
  }
};

const WRadioGroup = {
  name: 'WRadioGroup',

  props: {
    value: [String, Number, Boolean],
    disabled: Boolean,
    size: String
  },

  render(h) {
    return h('div', { class: 'w-radio-group' }, this.$slots.default);
  }
};

const WRadioButton = {
  name: 'WRadioButton',

  props: {
    value: [String, Number, Boolean],
    label: [String, Number, Boolean],
    disabled: Boolean,
    name: String
  },

  computed: {
    isGroup() {
      let parent = this.$parent;
      while (parent) {
        if (parent.$options.name === 'WRadioGroup') {
          this._radioGroup = parent;
          return true;
        }
        parent = parent.$parent;
      }
      return false;
    },

    model: {
      get() {
        return this.isGroup ? this._radioGroup.value : this.value;
      },
      set(val) {
        if (this.isGroup) {
          this._radioGroup.$emit('input', val);
        } else {
          this.$emit('input', val);
        }
      }
    },

    isChecked() {
      return this.model === this.label;
    },

    isDisabled() {
      return this.isGroup ? this._radioGroup.disabled || this.disabled : this.disabled;
    }
  },

  methods: {
    handleChange() {
      this.model = this.label;
      this.$emit('change', this.label);
    }
  },

  render(h) {
    return h('label', {
      class: ['w-radio-button', { 'is-checked': this.isChecked, 'is-disabled': this.isDisabled }]
    }, [
      h('input', {
        class: 'w-radio-button__original',
        attrs: {
          type: 'radio',
          disabled: this.isDisabled,
          name: this.name
        },
        domProps: {
          checked: this.isChecked
        },
        on: {
          change: this.handleChange
        }
      }),
      h('span', { class: 'w-radio-button__inner' }, this.$slots.default || this.label)
    ]);
  }
};

WRadio.install = function(Vue) {
  Vue.component(WRadio.name, WRadio);
  Vue.component(WRadioGroup.name, WRadioGroup);
  Vue.component(WRadioButton.name, WRadioButton);
};

export { WRadio, WRadioGroup, WRadioButton };
export default WRadio;
