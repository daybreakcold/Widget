/**
 * Checkbox 复选框组件
 */

const WCheckbox = {
  name: 'WCheckbox',

  props: {
    value: [Boolean, Array],
    label: [String, Number, Boolean],
    disabled: Boolean,
    indeterminate: Boolean,
    checked: Boolean,
    name: String,
    trueLabel: [String, Number],
    falseLabel: [String, Number],
    size: {
      type: String,
      default: 'default'
    }
  },

  computed: {
    isGroup() {
      let parent = this.$parent;
      while (parent) {
        if (parent.$options.name === 'WCheckboxGroup') {
          this._checkboxGroup = parent;
          return true;
        }
        parent = parent.$parent;
      }
      return false;
    },

    model: {
      get() {
        return this.isGroup ? this._checkboxGroup.value : this.value;
      },
      set(val) {
        if (this.isGroup) {
          this._checkboxGroup.$emit('input', val);
        } else {
          this.$emit('input', val);
        }
      }
    },

    isChecked() {
      if (Array.isArray(this.model)) {
        return this.model.includes(this.label);
      }
      if (this.trueLabel !== undefined) {
        return this.model === this.trueLabel;
      }
      return this.model;
    },

    isDisabled() {
      return this.isGroup ? this._checkboxGroup.disabled || this.disabled : this.disabled;
    },

    classes() {
      return [
        'w-checkbox',
        `w-checkbox--${this.size}`,
        {
          'is-checked': this.isChecked,
          'is-disabled': this.isDisabled,
          'is-indeterminate': this.indeterminate
        }
      ];
    }
  },

  methods: {
    handleChange(event) {
      const checked = event.target.checked;
      let newVal;

      if (Array.isArray(this.model)) {
        newVal = [...this.model];
        if (checked) {
          if (!newVal.includes(this.label)) {
            newVal.push(this.label);
          }
        } else {
          const index = newVal.indexOf(this.label);
          if (index > -1) {
            newVal.splice(index, 1);
          }
        }
      } else if (this.trueLabel !== undefined || this.falseLabel !== undefined) {
        newVal = checked ? this.trueLabel : this.falseLabel;
      } else {
        newVal = checked;
      }

      this.model = newVal;
      this.$emit('change', newVal);
    }
  },

  render(h) {
    return h('label', { class: this.classes }, [
      h('span', { class: 'w-checkbox__input' }, [
        h('span', { class: 'w-checkbox__inner' }),
        h('input', {
          class: 'w-checkbox__original',
          attrs: {
            type: 'checkbox',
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
      this.$slots.default || this.label ? h('span', { class: 'w-checkbox__label' }, this.$slots.default || this.label) : null
    ]);
  }
};

const WCheckboxGroup = {
  name: 'WCheckboxGroup',

  props: {
    value: {
      type: Array,
      default: () => []
    },
    disabled: Boolean,
    min: Number,
    max: Number,
    size: String
  },

  render(h) {
    return h('div', { class: 'w-checkbox-group' }, this.$slots.default);
  }
};

WCheckbox.install = function(Vue) {
  Vue.component(WCheckbox.name, WCheckbox);
  Vue.component(WCheckboxGroup.name, WCheckboxGroup);
};

export { WCheckbox, WCheckboxGroup };
export default WCheckbox;
