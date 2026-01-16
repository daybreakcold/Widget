/**
 * Cascader 级联选择器
 */

const WCascader = {
  name: 'WCascader',
  props: {
    value: Array,
    options: { type: Array, default: () => [] },
    placeholder: { type: String, default: '请选择' },
    disabled: Boolean,
    clearable: Boolean,
    showAllLevels: { type: Boolean, default: true },
    separator: { type: String, default: ' / ' },
    changeOnSelect: Boolean,
    expandTrigger: { type: String, default: 'click', validator: v => ['click', 'hover'].includes(v) },
    filterable: Boolean,
    props: { type: Object, default: () => ({ label: 'label', value: 'value', children: 'children' }) }
  },
  data() {
    return {
      visible: false,
      selectedValue: this.value || [],
      menus: [this.options],
      inputValue: '',
      filterResults: []
    };
  },
  computed: {
    displayValue() {
      if (!this.selectedValue.length) return '';
      const labels = this.getLabels(this.selectedValue);
      return this.showAllLevels ? labels.join(this.separator) : labels[labels.length - 1];
    }
  },
  watch: {
    value(val) { this.selectedValue = val || []; },
    options() { this.menus = [this.options]; }
  },
  methods: {
    getLabels(values) {
      const labels = [];
      let current = this.options;
      values.forEach(val => {
        const item = current.find(opt => opt[this.props.value] === val);
        if (item) {
          labels.push(item[this.props.label]);
          current = item[this.props.children] || [];
        }
      });
      return labels;
    },
    toggleDropdown() {
      if (this.disabled) return;
      this.visible = !this.visible;
    },
    handleMenuClick(item, level) {
      const newValue = this.selectedValue.slice(0, level);
      newValue.push(item[this.props.value]);
      this.selectedValue = newValue;

      if (item[this.props.children] && item[this.props.children].length) {
        this.menus = this.menus.slice(0, level + 1);
        this.menus.push(item[this.props.children]);
      } else {
        this.menus = this.menus.slice(0, level + 1);
        this.visible = false;
        this.$emit('input', this.selectedValue);
        this.$emit('change', this.selectedValue);
      }

      if (this.changeOnSelect) {
        this.$emit('input', this.selectedValue);
        this.$emit('change', this.selectedValue);
      }
    },
    handleMenuHover(item, level) {
      if (this.expandTrigger !== 'hover') return;
      if (item[this.props.children] && item[this.props.children].length) {
        this.menus = this.menus.slice(0, level + 1);
        this.menus.push(item[this.props.children]);
      }
    },
    handleClear() {
      this.selectedValue = [];
      this.menus = [this.options];
      this.$emit('input', []);
      this.$emit('change', []);
      this.$emit('clear');
    },
    isSelected(item, level) {
      return this.selectedValue[level] === item[this.props.value];
    }
  },
  render(h) {
    const input = h('div', {
      class: ['w-cascader__input', { 'is-focus': this.visible }],
      on: { click: this.toggleDropdown }
    }, [
      h('span', { class: 'w-cascader__value' }, this.displayValue || h('span', { class: 'w-cascader__placeholder' }, this.placeholder)),
      this.clearable && this.selectedValue.length
        ? h('span', { class: 'w-cascader__clear', on: { click: e => { e.stopPropagation(); this.handleClear(); } } }, '×')
        : h('span', { class: 'w-cascader__arrow' }, '▼')
    ]);

    const menus = this.visible ? h('div', { class: 'w-cascader__menus' },
      this.menus.map((menu, level) =>
        h('ul', { class: 'w-cascader__menu', key: level },
          menu.map(item =>
            h('li', {
              class: ['w-cascader__menu-item', {
                'is-selected': this.isSelected(item, level),
                'is-disabled': item.disabled,
                'has-children': item[this.props.children] && item[this.props.children].length
              }],
              key: item[this.props.value],
              on: {
                click: () => !item.disabled && this.handleMenuClick(item, level),
                mouseenter: () => this.handleMenuHover(item, level)
              }
            }, [
              h('span', { class: 'w-cascader__label' }, item[this.props.label]),
              item[this.props.children] && item[this.props.children].length
                ? h('span', { class: 'w-cascader__arrow' }, '›')
                : null
            ])
          )
        )
      )
    ) : null;

    return h('div', {
      class: ['w-cascader', { 'is-disabled': this.disabled }],
      directives: [{ name: 'click-outside', value: () => { this.visible = false; } }]
    }, [input, menus]);
  }
};

WCascader.install = function(Vue) { Vue.component(WCascader.name, WCascader); };
export default WCascader;
