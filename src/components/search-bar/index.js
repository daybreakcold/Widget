/**
 * SearchBar 搜索栏组件
 */

const WSearchBar = {
  name: 'WSearchBar',
  props: {
    value: String,
    placeholder: { type: String, default: '请输入搜索关键词' },
    showAction: Boolean,
    actionText: { type: String, default: '搜索' },
    disabled: Boolean,
    readonly: Boolean,
    clearable: { type: Boolean, default: true },
    autofocus: Boolean,
    maxlength: Number,
    inputAlign: { type: String, default: 'left' },
    leftIcon: { type: String, default: '🔍' },
    rightIcon: String,
    background: String,
    shape: { type: String, default: 'square', validator: v => ['square', 'round'].includes(v) }
  },
  data() {
    return { focused: false, inputValue: this.value || '' };
  },
  computed: {
    showClear() { return this.clearable && this.inputValue && this.focused; }
  },
  watch: {
    value(val) { this.inputValue = val; }
  },
  mounted() {
    if (this.autofocus) this.$refs.input.focus();
  },
  methods: {
    onInput(e) {
      this.inputValue = e.target.value;
      this.$emit('input', this.inputValue);
      this.$emit('change', this.inputValue);
    },
    onFocus(e) {
      this.focused = true;
      this.$emit('focus', e);
    },
    onBlur(e) {
      setTimeout(() => { this.focused = false; }, 100);
      this.$emit('blur', e);
    },
    onClear() {
      this.inputValue = '';
      this.$emit('input', '');
      this.$emit('clear');
      this.$refs.input.focus();
    },
    onSearch() {
      this.$emit('search', this.inputValue);
    },
    onKeypress(e) {
      if (e.keyCode === 13) {
        e.preventDefault();
        this.onSearch();
      }
    },
    onCancel() {
      this.inputValue = '';
      this.$emit('input', '');
      this.$emit('cancel');
    }
  },
  render(h) {
    const leftIcon = this.leftIcon ? h('span', { class: 'w-search-bar__icon w-search-bar__icon--left' }, this.leftIcon) : null;

    const input = h('input', {
      ref: 'input',
      class: 'w-search-bar__input',
      style: { textAlign: this.inputAlign },
      attrs: {
        type: 'search',
        placeholder: this.placeholder,
        disabled: this.disabled,
        readonly: this.readonly,
        maxlength: this.maxlength
      },
      domProps: { value: this.inputValue },
      on: {
        input: this.onInput,
        focus: this.onFocus,
        blur: this.onBlur,
        keypress: this.onKeypress
      }
    });

    const clearBtn = this.showClear ? h('span', {
      class: 'w-search-bar__clear',
      on: { click: this.onClear }
    }, '×') : null;

    const rightIcon = this.rightIcon ? h('span', {
      class: 'w-search-bar__icon w-search-bar__icon--right'
    }, this.rightIcon) : null;

    const field = h('div', { class: ['w-search-bar__field', `w-search-bar__field--${this.shape}`] }, [leftIcon, input, clearBtn, rightIcon]);

    const action = this.showAction ? h('div', {
      class: 'w-search-bar__action',
      on: { click: this.onSearch }
    }, this.$slots.action || this.actionText) : null;

    return h('div', {
      class: ['w-search-bar', { 'is-focused': this.focused }],
      style: this.background ? { background: this.background } : {}
    }, [field, action]);
  }
};

WSearchBar.install = function(Vue) { Vue.component(WSearchBar.name, WSearchBar); };
export default WSearchBar;
