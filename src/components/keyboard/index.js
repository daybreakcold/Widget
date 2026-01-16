/**
 * Keyboard 数字键盘组件
 */

const WKeyboard = {
  name: 'WKeyboard',
  props: {
    value: Boolean,
    title: String,
    theme: { type: String, default: 'default' },
    maxlength: Number,
    transition: { type: Boolean, default: true },
    zIndex: { type: Number, default: 100 },
    extraKey: { type: [String, Array], default: '' },
    closeButtonText: { type: String, default: '完成' },
    deleteButtonText: String,
    closeButtonLoading: Boolean,
    showDeleteKey: { type: Boolean, default: true },
    hideOnClickOutside: { type: Boolean, default: true },
    randomKeyOrder: Boolean,
    safeAreaInsetBottom: { type: Boolean, default: true }
  },
  data() {
    return { inputValue: '' };
  },
  computed: {
    visible: {
      get() { return this.value; },
      set(val) { this.$emit('input', val); }
    },
    keys() {
      const keys = this.randomKeyOrder
        ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].sort(() => Math.random() - 0.5)
        : [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
      return keys.map(String);
    },
    extraKeys() {
      if (Array.isArray(this.extraKey)) return this.extraKey;
      return this.extraKey ? [this.extraKey] : [''];
    }
  },
  methods: {
    onKeyPress(key) {
      if (this.maxlength && this.inputValue.length >= this.maxlength) return;
      this.inputValue += key;
      this.$emit('press', key);
      this.$emit('change', this.inputValue);
    },
    onDelete() {
      if (this.inputValue.length > 0) {
        this.inputValue = this.inputValue.slice(0, -1);
        this.$emit('delete');
        this.$emit('change', this.inputValue);
      }
    },
    onClose() {
      this.visible = false;
      this.$emit('close');
    },
    onBlur() {
      this.$emit('blur');
    },
    clear() {
      this.inputValue = '';
      this.$emit('change', '');
    },
    getValue() {
      return this.inputValue;
    }
  },
  render(h) {
    if (!this.visible) return null;

    const title = (this.title || this.closeButtonText)
      ? h('div', { class: 'w-keyboard__header' }, [
          this.title ? h('span', { class: 'w-keyboard__title' }, this.title) : null,
          h('span', { class: 'w-keyboard__close', on: { click: this.onClose } }, this.closeButtonText)
        ])
      : null;

    const renderKey = (key, type = 'default') => {
      return h('div', {
        class: ['w-keyboard__key', `w-keyboard__key--${type}`],
        on: { click: () => type === 'delete' ? this.onDelete() : this.onKeyPress(key) }
      }, type === 'delete' ? (this.deleteButtonText || '⌫') : key);
    };

    const row1 = h('div', { class: 'w-keyboard__row' }, this.keys.slice(0, 3).map(k => renderKey(k)));
    const row2 = h('div', { class: 'w-keyboard__row' }, this.keys.slice(3, 6).map(k => renderKey(k)));
    const row3 = h('div', { class: 'w-keyboard__row' }, this.keys.slice(6, 9).map(k => renderKey(k)));

    const lastRow = h('div', { class: 'w-keyboard__row' }, [
      this.extraKeys[0] ? renderKey(this.extraKeys[0], 'extra') : h('div', { class: 'w-keyboard__key w-keyboard__key--empty' }),
      renderKey(this.keys[9]),
      this.showDeleteKey ? renderKey('', 'delete') : (this.extraKeys[1] ? renderKey(this.extraKeys[1], 'extra') : h('div', { class: 'w-keyboard__key w-keyboard__key--empty' }))
    ]);

    return h('div', {
      class: ['w-keyboard', `w-keyboard--${this.theme}`, { 'safe-area-inset-bottom': this.safeAreaInsetBottom }],
      style: { zIndex: this.zIndex }
    }, [title, h('div', { class: 'w-keyboard__body' }, [row1, row2, row3, lastRow])]);
  }
};

WKeyboard.install = function(Vue) { Vue.component(WKeyboard.name, WKeyboard); };
export default WKeyboard;
