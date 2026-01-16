/**
 * Textarea 多行文本框组件
 */

const WTextarea = {
  name: 'WTextarea',

  props: {
    value: [String, Number],
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    maxlength: [String, Number],
    minlength: [String, Number],
    showWordLimit: Boolean,
    rows: {
      type: Number,
      default: 3
    },
    autosize: [Boolean, Object],
    resize: {
      type: String,
      validator: v => ['none', 'both', 'horizontal', 'vertical'].includes(v)
    },
    autofocus: Boolean,
    name: String,
    form: String
  },

  data() {
    return {
      focused: false,
      textareaCalcStyle: {}
    };
  },

  computed: {
    classes() {
      return [
        'w-textarea',
        {
          'is-disabled': this.disabled,
          'is-focused': this.focused,
          'is-exceed': this.isExceed
        }
      ];
    },

    textareaStyle() {
      return {
        ...this.textareaCalcStyle,
        resize: this.resize
      };
    },

    textLength() {
      return String(this.value || '').length;
    },

    isExceed() {
      return this.maxlength && this.textLength > this.maxlength;
    }
  },

  watch: {
    value() {
      this.$nextTick(this.resizeTextarea);
    }
  },

  mounted() {
    this.resizeTextarea();
  },

  methods: {
    focus() {
      this.$refs.textarea.focus();
    },

    blur() {
      this.$refs.textarea.blur();
    },

    select() {
      this.$refs.textarea.select();
    },

    resizeTextarea() {
      if (!this.autosize) return;

      const { minRows, maxRows } = typeof this.autosize === 'object'
        ? this.autosize
        : { minRows: undefined, maxRows: undefined };

      this.textareaCalcStyle = this.calcTextareaHeight(
        this.$refs.textarea,
        minRows,
        maxRows
      );
    },

    calcTextareaHeight(textarea, minRows, maxRows) {
      if (!textarea) return {};

      const style = window.getComputedStyle(textarea);
      const lineHeight = parseFloat(style.lineHeight);
      const paddingTop = parseFloat(style.paddingTop);
      const paddingBottom = parseFloat(style.paddingBottom);
      const borderTop = parseFloat(style.borderTopWidth);
      const borderBottom = parseFloat(style.borderBottomWidth);

      // 创建隐藏元素计算高度
      const hiddenTextarea = document.createElement('textarea');
      hiddenTextarea.style.cssText = `
        position: absolute;
        top: -9999px;
        left: -9999px;
        width: ${style.width};
        font-size: ${style.fontSize};
        font-family: ${style.fontFamily};
        line-height: ${style.lineHeight};
        padding: ${style.padding};
        border: ${style.border};
        box-sizing: ${style.boxSizing};
        word-break: break-all;
      `;
      hiddenTextarea.value = textarea.value || textarea.placeholder || '';
      document.body.appendChild(hiddenTextarea);

      let height = hiddenTextarea.scrollHeight;
      document.body.removeChild(hiddenTextarea);

      if (minRows !== undefined) {
        const minHeight = lineHeight * minRows + paddingTop + paddingBottom + borderTop + borderBottom;
        height = Math.max(minHeight, height);
      }

      if (maxRows !== undefined) {
        const maxHeight = lineHeight * maxRows + paddingTop + paddingBottom + borderTop + borderBottom;
        height = Math.min(maxHeight, height);
      }

      return {
        height: height + 'px',
        overflowY: maxRows && height >= lineHeight * maxRows + paddingTop + paddingBottom ? 'auto' : 'hidden'
      };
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
    }
  },

  render(h) {
    return h('div', { class: this.classes }, [
      h('textarea', {
        ref: 'textarea',
        class: 'w-textarea__inner',
        style: this.textareaStyle,
        attrs: {
          placeholder: this.placeholder,
          disabled: this.disabled,
          readonly: this.readonly,
          maxlength: this.maxlength,
          minlength: this.minlength,
          rows: this.rows,
          autofocus: this.autofocus,
          name: this.name,
          form: this.form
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
      }),
      this.showWordLimit && this.maxlength ? h('span', {
        class: 'w-textarea__count'
      }, `${this.textLength}/${this.maxlength}`) : null
    ]);
  }
};

WTextarea.install = function(Vue) {
  Vue.component(WTextarea.name, WTextarea);
};

export default WTextarea;
