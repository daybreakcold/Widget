/**
 * Input 输入框组件
 */

const WInput = {
  name: 'WInput',

  props: {
    value: [String, Number],
    type: {
      type: String,
      default: 'text'
    },
    size: {
      type: String,
      default: 'default',
      validator: v => ['small', 'default', 'large'].includes(v)
    },
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    clearable: Boolean,
    showPassword: Boolean,
    showWordLimit: Boolean,
    maxlength: [String, Number],
    minlength: [String, Number],
    prefix: String,
    suffix: String,
    prefixIcon: String,
    suffixIcon: String,
    autocomplete: {
      type: String,
      default: 'off'
    },
    autofocus: Boolean,
    name: String,
    form: String,
    tabindex: String
  },

  data() {
    return {
      focused: false,
      hovering: false,
      passwordVisible: false
    };
  },

  computed: {
    classes() {
      return [
        'w-input',
        `w-input--${this.size}`,
        {
          'is-disabled': this.disabled,
          'is-focused': this.focused,
          'w-input--prefix': this.prefix || this.prefixIcon || this.$slots.prefix,
          'w-input--suffix': this.suffix || this.suffixIcon || this.$slots.suffix || this.clearable || this.showPassword
        }
      ];
    },

    nativeInputType() {
      if (this.showPassword) {
        return this.passwordVisible ? 'text' : 'password';
      }
      return this.type;
    },

    showClear() {
      return this.clearable && !this.disabled && !this.readonly && this.value && (this.focused || this.hovering);
    },

    showPwdVisible() {
      return this.showPassword && !this.disabled && !this.readonly && this.value;
    },

    textLength() {
      return String(this.value || '').length;
    },

    isWordLimitVisible() {
      return this.showWordLimit && this.maxlength && (this.type === 'text' || this.type === 'textarea');
    }
  },

  methods: {
    focus() {
      this.$refs.input.focus();
    },

    blur() {
      this.$refs.input.blur();
    },

    select() {
      this.$refs.input.select();
    },

    handleInput(event) {
      this.$emit('input', event.target.value);
    },

    handleChange(event) {
      this.$emit('change', event.target.value);
    },

    handleFocus(event) {
      this.focused = true;
      this.$emit('focus', event);
    },

    handleBlur(event) {
      this.focused = false;
      this.$emit('blur', event);
    },

    handleClear() {
      this.$emit('input', '');
      this.$emit('change', '');
      this.$emit('clear');
      this.focus();
    },

    handlePasswordVisible() {
      this.passwordVisible = !this.passwordVisible;
      this.focus();
    }
  },

  render(h) {
    // 前缀
    const prefix = [];
    if (this.$slots.prefix) {
      prefix.push(h('span', { class: 'w-input__prefix' }, this.$slots.prefix));
    } else if (this.prefixIcon) {
      prefix.push(h('span', { class: 'w-input__prefix' }, [
        h('i', { class: ['w-input__icon', this.prefixIcon] })
      ]));
    } else if (this.prefix) {
      prefix.push(h('span', { class: 'w-input__prefix-inner' }, this.prefix));
    }

    // 后缀
    const suffix = [];
    if (this.showClear) {
      suffix.push(h('span', {
        class: 'w-input__suffix-icon w-input__clear',
        on: { click: this.handleClear }
      }, '×'));
    }
    if (this.showPwdVisible) {
      suffix.push(h('span', {
        class: 'w-input__suffix-icon w-input__password',
        on: { click: this.handlePasswordVisible }
      }, this.passwordVisible ? '👁' : '👁‍🗨'));
    }
    if (this.$slots.suffix) {
      suffix.push(h('span', { class: 'w-input__suffix' }, this.$slots.suffix));
    } else if (this.suffixIcon) {
      suffix.push(h('span', { class: 'w-input__suffix' }, [
        h('i', { class: ['w-input__icon', this.suffixIcon] })
      ]));
    } else if (this.suffix) {
      suffix.push(h('span', { class: 'w-input__suffix-inner' }, this.suffix));
    }
    if (this.isWordLimitVisible) {
      suffix.push(h('span', { class: 'w-input__count' }, `${this.textLength}/${this.maxlength}`));
    }

    // 输入框
    const input = h('input', {
      ref: 'input',
      class: 'w-input__inner',
      attrs: {
        type: this.nativeInputType,
        placeholder: this.placeholder,
        disabled: this.disabled,
        readonly: this.readonly,
        maxlength: this.maxlength,
        minlength: this.minlength,
        autocomplete: this.autocomplete,
        autofocus: this.autofocus,
        name: this.name,
        form: this.form,
        tabindex: this.tabindex
      },
      domProps: {
        value: this.value
      },
      on: {
        input: this.handleInput,
        change: this.handleChange,
        focus: this.handleFocus,
        blur: this.handleBlur
      }
    });

    return h('div', {
      class: this.classes,
      on: {
        mouseenter: () => { this.hovering = true; },
        mouseleave: () => { this.hovering = false; }
      }
    }, [
      ...prefix,
      input,
      suffix.length ? h('span', { class: 'w-input__suffix-wrapper' }, suffix) : null
    ]);
  }
};

WInput.install = function(Vue) {
  Vue.component(WInput.name, WInput);
};

export default WInput;
