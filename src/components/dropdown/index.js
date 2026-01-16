/**
 * Dropdown 下拉菜单组件
 */

const WDropdownItem = {
  name: 'WDropdownItem',
  inject: ['wDropdown'],
  props: {
    command: [String, Number, Object],
    disabled: Boolean,
    divided: Boolean,
    icon: String
  },
  methods: {
    handleClick() {
      if (this.disabled) return;
      this.wDropdown && this.wDropdown.handleItemClick(this.command);
    }
  },
  render(h) {
    return h('li', {
      class: ['w-dropdown-item', { 'is-disabled': this.disabled, 'is-divided': this.divided }],
      on: { click: this.handleClick }
    }, [
      this.icon ? h('i', { class: this.icon }) : null,
      this.$slots.default
    ]);
  }
};

const WDropdownMenu = {
  name: 'WDropdownMenu',
  render(h) {
    return h('ul', { class: 'w-dropdown-menu' }, this.$slots.default);
  }
};

const WDropdown = {
  name: 'WDropdown',
  provide() { return { wDropdown: this }; },
  props: {
    trigger: { type: String, default: 'hover', validator: v => ['hover', 'click'].includes(v) },
    hideOnClick: { type: Boolean, default: true },
    placement: { type: String, default: 'bottom' },
    disabled: Boolean,
    splitButton: Boolean,
    type: String,
    size: String
  },
  data() {
    return { visible: false, timeout: null };
  },
  computed: {
    dropdownStyle() {
      const style = {};
      if (this.placement.includes('bottom')) style.top = '100%';
      else if (this.placement.includes('top')) style.bottom = '100%';
      if (this.placement.includes('end')) style.right = '0';
      else style.left = '0';
      return style;
    }
  },
  methods: {
    show() {
      if (this.disabled) return;
      clearTimeout(this.timeout);
      this.visible = true;
      this.$emit('visible-change', true);
    },
    hide() {
      this.timeout = setTimeout(() => {
        this.visible = false;
        this.$emit('visible-change', false);
      }, 150);
    },
    toggle() {
      this.visible ? this.hide() : this.show();
    },
    handleItemClick(command) {
      this.$emit('command', command);
      if (this.hideOnClick) this.hide();
    },
    handleTriggerClick() {
      if (this.trigger === 'click') this.toggle();
    }
  },
  render(h) {
    const triggerEl = h('div', {
      class: 'w-dropdown__trigger',
      on: {
        click: this.handleTriggerClick,
        mouseenter: this.trigger === 'hover' ? this.show : null,
        mouseleave: this.trigger === 'hover' ? this.hide : null
      }
    }, this.$slots.default);

    const dropdown = this.visible ? h('div', {
      class: 'w-dropdown__popper',
      style: this.dropdownStyle,
      on: {
        mouseenter: this.trigger === 'hover' ? this.show : null,
        mouseleave: this.trigger === 'hover' ? this.hide : null
      }
    }, this.$slots.dropdown) : null;

    return h('div', {
      class: ['w-dropdown', { 'is-disabled': this.disabled }]
    }, [triggerEl, dropdown]);
  }
};

WDropdown.install = function(Vue) {
  Vue.component(WDropdown.name, WDropdown);
  Vue.component(WDropdownMenu.name, WDropdownMenu);
  Vue.component(WDropdownItem.name, WDropdownItem);
};

export { WDropdown, WDropdownMenu, WDropdownItem };
export default WDropdown;
