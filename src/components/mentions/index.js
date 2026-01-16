/**
 * Mentions @提及组件
 */

const WMentions = {
  name: 'WMentions',
  props: {
    value: String,
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    rows: { type: Number, default: 3 },
    prefix: { type: [String, Array], default: '@' },
    split: { type: String, default: ' ' },
    filterOption: Function,
    options: { type: Array, default: () => [] },
    loading: Boolean
  },
  data() {
    return {
      visible: false,
      mentionQuery: '',
      mentionStart: -1,
      currentPrefix: '',
      highlightIndex: 0
    };
  },
  computed: {
    prefixList() {
      return Array.isArray(this.prefix) ? this.prefix : [this.prefix];
    },
    filteredOptions() {
      if (!this.mentionQuery) return this.options;
      if (this.filterOption) {
        return this.options.filter(opt => this.filterOption(this.mentionQuery, opt));
      }
      return this.options.filter(opt => {
        const label = opt.label || opt.value || opt;
        return label.toLowerCase().includes(this.mentionQuery.toLowerCase());
      });
    }
  },
  methods: {
    handleInput(e) {
      const value = e.target.value;
      this.$emit('input', value);

      const cursorPos = e.target.selectionStart;
      const textBeforeCursor = value.substring(0, cursorPos);

      // Check for trigger prefix
      let found = false;
      for (const prefix of this.prefixList) {
        const lastPrefixIndex = textBeforeCursor.lastIndexOf(prefix);
        if (lastPrefixIndex >= 0) {
          const textAfterPrefix = textBeforeCursor.substring(lastPrefixIndex + prefix.length);
          if (!/\s/.test(textAfterPrefix)) {
            this.mentionStart = lastPrefixIndex;
            this.mentionQuery = textAfterPrefix;
            this.currentPrefix = prefix;
            this.visible = true;
            this.highlightIndex = 0;
            found = true;
            this.$emit('search', textAfterPrefix, prefix);
            break;
          }
        }
      }

      if (!found) {
        this.visible = false;
        this.mentionQuery = '';
      }
    },
    handleKeydown(e) {
      if (!this.visible) return;

      switch (e.keyCode) {
        case 40: // down
          e.preventDefault();
          this.highlightIndex = Math.min(this.highlightIndex + 1, this.filteredOptions.length - 1);
          break;
        case 38: // up
          e.preventDefault();
          this.highlightIndex = Math.max(this.highlightIndex - 1, 0);
          break;
        case 13: // enter
          e.preventDefault();
          if (this.filteredOptions.length) {
            this.selectOption(this.filteredOptions[this.highlightIndex]);
          }
          break;
        case 27: // esc
          this.visible = false;
          break;
      }
    },
    selectOption(option) {
      const label = option.label || option.value || option;
      const value = this.value || '';
      const beforeMention = value.substring(0, this.mentionStart);
      const afterMention = value.substring(this.mentionStart + this.currentPrefix.length + this.mentionQuery.length);

      const newValue = beforeMention + this.currentPrefix + label + this.split + afterMention;
      this.$emit('input', newValue);
      this.$emit('select', option, this.currentPrefix);

      this.visible = false;
      this.mentionQuery = '';

      this.$nextTick(() => {
        const textarea = this.$refs.textarea;
        if (textarea) {
          const cursorPos = beforeMention.length + this.currentPrefix.length + label.length + this.split.length;
          textarea.setSelectionRange(cursorPos, cursorPos);
          textarea.focus();
        }
      });
    },
    handleBlur() {
      setTimeout(() => { this.visible = false; }, 200);
      this.$emit('blur');
    }
  },
  render(h) {
    const textarea = h('textarea', {
      ref: 'textarea',
      class: 'w-mentions__textarea',
      attrs: {
        placeholder: this.placeholder,
        disabled: this.disabled,
        readonly: this.readonly,
        rows: this.rows
      },
      domProps: { value: this.value },
      on: {
        input: this.handleInput,
        keydown: this.handleKeydown,
        blur: this.handleBlur,
        focus: () => this.$emit('focus')
      }
    });

    const dropdown = this.visible ? h('div', { class: 'w-mentions__dropdown' }, [
      this.loading
        ? h('div', { class: 'w-mentions__loading' }, '加载中...')
        : this.filteredOptions.length
          ? h('ul', { class: 'w-mentions__list' },
              this.filteredOptions.map((opt, index) => {
                const label = opt.label || opt.value || opt;
                return h('li', {
                  class: ['w-mentions__option', { 'is-highlighted': index === this.highlightIndex }],
                  key: index,
                  on: {
                    click: () => this.selectOption(opt),
                    mouseenter: () => { this.highlightIndex = index; }
                  }
                }, this.$scopedSlots.option ? this.$scopedSlots.option({ option: opt }) : label);
              })
            )
          : h('div', { class: 'w-mentions__empty' }, '无匹配结果')
    ]) : null;

    return h('div', { class: ['w-mentions', { 'is-disabled': this.disabled }] }, [textarea, dropdown]);
  }
};

WMentions.install = function(Vue) { Vue.component(WMentions.name, WMentions); };
export default WMentions;
