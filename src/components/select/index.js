/**
 * Select 选择器组件
 */

const WSelect = {
  name: 'WSelect',
  props: {
    value: [String, Number, Array],
    multiple: Boolean,
    disabled: Boolean,
    clearable: Boolean,
    filterable: Boolean,
    placeholder: { type: String, default: '请选择' },
    size: String,
    popperClass: String,
    collapseTags: Boolean
  },
  data() {
    return { visible: false, query: '', options: [], hoverIndex: -1, inputWidth: 0 };
  },
  computed: {
    classes() {
      return ['w-select', { 'is-disabled': this.disabled, 'is-multiple': this.multiple, 'is-focus': this.visible }, this.size ? `w-select--${this.size}` : ''];
    },
    selectedLabel() {
      if (this.multiple) return '';
      const option = this.options.find(o => o.value === this.value);
      return option ? option.label : '';
    },
    selectedOptions() {
      if (!this.multiple) return [];
      return this.options.filter(o => Array.isArray(this.value) && this.value.includes(o.value));
    },
    filteredOptions() {
      if (!this.filterable || !this.query) return this.options;
      return this.options.filter(o => o.label.toLowerCase().includes(this.query.toLowerCase()));
    }
  },
  watch: {
    visible(val) { if (!val) this.query = ''; }
  },
  mounted() { this.inputWidth = this.$el.offsetWidth; },
  methods: {
    toggleMenu() {
      if (this.disabled) return;
      this.visible = !this.visible;
    },
    handleOptionClick(option) {
      if (option.disabled) return;
      if (this.multiple) {
        const value = Array.isArray(this.value) ? [...this.value] : [];
        const index = value.indexOf(option.value);
        if (index > -1) { value.splice(index, 1); }
        else { value.push(option.value); }
        this.$emit('input', value);
        this.$emit('change', value);
      } else {
        this.$emit('input', option.value);
        this.$emit('change', option.value);
        this.visible = false;
      }
    },
    handleClear(e) {
      e.stopPropagation();
      this.$emit('input', this.multiple ? [] : '');
      this.$emit('change', this.multiple ? [] : '');
      this.$emit('clear');
    },
    handleQueryChange(e) { this.query = e.target.value; },
    removeTag(option, e) {
      e.stopPropagation();
      const value = this.value.filter(v => v !== option.value);
      this.$emit('input', value);
      this.$emit('change', value);
      this.$emit('remove-tag', option.value);
    },
    addOption(option) { this.options.push(option); },
    removeOption(option) {
      const index = this.options.indexOf(option);
      if (index > -1) this.options.splice(index, 1);
    }
  },
  render(h) {
    const tags = this.multiple && this.selectedOptions.length ? h('div', { class: 'w-select__tags' },
      (this.collapseTags && this.selectedOptions.length > 1
        ? [this.selectedOptions[0], { label: `+${this.selectedOptions.length - 1}`, value: '__collapse__' }]
        : this.selectedOptions
      ).map(o => h('span', { key: o.value, class: 'w-select__tag' }, [
        h('span', o.label),
        o.value !== '__collapse__' ? h('span', { class: 'w-select__tag-close', on: { click: e => this.removeTag(o, e) } }, '×') : null
      ]))
    ) : null;

    const input = h('div', { class: 'w-select__input-wrapper' }, [
      this.filterable && this.visible
        ? h('input', { class: 'w-select__input', attrs: { type: 'text', placeholder: this.selectedLabel || this.placeholder }, domProps: { value: this.query }, on: { input: this.handleQueryChange } })
        : h('span', { class: 'w-select__selected' }, this.selectedLabel || h('span', { class: 'w-select__placeholder' }, this.placeholder))
    ]);

    const suffix = h('span', { class: 'w-select__suffix' }, [
      this.clearable && (this.multiple ? this.value && this.value.length : this.value)
        ? h('span', { class: 'w-select__clear', on: { click: this.handleClear } }, '×')
        : h('span', { class: ['w-select__arrow', { 'is-reverse': this.visible }] }, '▼')
    ]);

    const dropdown = h('transition', { props: { name: 'w-select-dropdown' } }, [
      h('div', { class: ['w-select__dropdown', this.popperClass], directives: [{ name: 'show', value: this.visible }], style: { minWidth: this.inputWidth + 'px' } }, [
        h('ul', { class: 'w-select__options' }, this.filteredOptions.length
          ? this.filteredOptions.map(o => h('li', {
              key: o.value,
              class: ['w-select__option', { 'is-selected': this.multiple ? (this.value || []).includes(o.value) : this.value === o.value, 'is-disabled': o.disabled }],
              on: { click: () => this.handleOptionClick(o) }
            }, o.label))
          : [h('li', { class: 'w-select__empty' }, '无匹配数据')]
        )
      ])
    ]);

    return h('div', { class: this.classes, directives: [{ name: 'click-outside', value: () => { this.visible = false; } }] }, [
      h('div', { class: 'w-select__trigger', on: { click: this.toggleMenu } }, [tags, input, suffix]),
      dropdown
    ]);
  }
};

const WOption = {
  name: 'WOption',
  props: { value: { required: true }, label: { type: String, required: true }, disabled: Boolean },
  computed: {
    select() {
      let parent = this.$parent;
      while (parent && parent.$options.name !== 'WSelect') parent = parent.$parent;
      return parent;
    }
  },
  created() { this.select && this.select.addOption(this); },
  beforeDestroy() { this.select && this.select.removeOption(this); },
  render() { return null; }
};

WSelect.install = function(Vue) {
  Vue.component(WSelect.name, WSelect);
  Vue.component(WOption.name, WOption);
};

export { WSelect, WOption };
export default WSelect;
