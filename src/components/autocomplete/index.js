/**
 * Autocomplete 自动补全输入框
 */

const WAutocomplete = {
  name: 'WAutocomplete',
  props: {
    value: String,
    placeholder: String,
    disabled: Boolean,
    clearable: Boolean,
    fetchSuggestions: Function,
    triggerOnFocus: { type: Boolean, default: true },
    debounce: { type: Number, default: 300 },
    placement: { type: String, default: 'bottom-start' },
    popperClass: String,
    highlightFirstItem: { type: Boolean, default: false }
  },
  data() {
    return {
      inputValue: this.value || '',
      suggestions: [],
      loading: false,
      visible: false,
      highlightedIndex: -1,
      timeout: null
    };
  },
  watch: {
    value(val) { this.inputValue = val; }
  },
  methods: {
    handleInput(e) {
      const value = e.target.value;
      this.inputValue = value;
      this.$emit('input', value);

      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => {
        this.fetchData(value);
      }, this.debounce);
    },
    handleFocus() {
      this.$emit('focus');
      if (this.triggerOnFocus) {
        this.fetchData(this.inputValue);
      }
    },
    handleBlur() {
      setTimeout(() => {
        this.visible = false;
        this.$emit('blur');
      }, 200);
    },
    fetchData(query) {
      if (!this.fetchSuggestions) return;

      this.loading = true;
      this.fetchSuggestions(query, (suggestions) => {
        this.loading = false;
        this.suggestions = suggestions || [];
        this.visible = this.suggestions.length > 0;
        if (this.highlightFirstItem && this.suggestions.length) {
          this.highlightedIndex = 0;
        }
      });
    },
    handleSelect(item) {
      this.inputValue = item.value || item;
      this.$emit('input', this.inputValue);
      this.$emit('select', item);
      this.visible = false;
    },
    handleClear() {
      this.inputValue = '';
      this.$emit('input', '');
      this.$emit('clear');
    },
    handleKeydown(e) {
      switch (e.keyCode) {
        case 40: // down
          e.preventDefault();
          this.highlightedIndex = Math.min(this.highlightedIndex + 1, this.suggestions.length - 1);
          break;
        case 38: // up
          e.preventDefault();
          this.highlightedIndex = Math.max(this.highlightedIndex - 1, 0);
          break;
        case 13: // enter
          if (this.visible && this.highlightedIndex >= 0) {
            e.preventDefault();
            this.handleSelect(this.suggestions[this.highlightedIndex]);
          }
          break;
        case 27: // esc
          this.visible = false;
          break;
      }
    }
  },
  render(h) {
    const input = h('input', {
      class: 'w-autocomplete__input',
      attrs: { type: 'text', placeholder: this.placeholder, disabled: this.disabled },
      domProps: { value: this.inputValue },
      on: {
        input: this.handleInput,
        focus: this.handleFocus,
        blur: this.handleBlur,
        keydown: this.handleKeydown
      }
    });

    const clearBtn = this.clearable && this.inputValue
      ? h('span', { class: 'w-autocomplete__clear', on: { click: this.handleClear } }, '×')
      : null;

    const loading = this.loading
      ? h('div', { class: 'w-autocomplete__loading' }, '加载中...')
      : null;

    const suggestions = this.visible && !this.loading
      ? h('ul', { class: ['w-autocomplete__suggestions', this.popperClass] },
          this.suggestions.map((item, index) =>
            h('li', {
              class: ['w-autocomplete__suggestion', { 'is-highlighted': index === this.highlightedIndex }],
              key: index,
              on: {
                click: () => this.handleSelect(item),
                mouseenter: () => { this.highlightedIndex = index; }
              }
            }, this.$scopedSlots.default ? this.$scopedSlots.default({ item }) : (item.value || item))
          )
        )
      : null;

    return h('div', { class: ['w-autocomplete', { 'is-disabled': this.disabled }] }, [
      h('div', { class: 'w-autocomplete__wrapper' }, [input, clearBtn]),
      loading,
      suggestions
    ]);
  }
};

WAutocomplete.install = function(Vue) { Vue.component(WAutocomplete.name, WAutocomplete); };
export default WAutocomplete;
