/**
 * Menu 菜单导航组件
 */

const WMenu = {
  name: 'WMenu',
  props: {
    mode: { type: String, default: 'vertical', validator: v => ['horizontal', 'vertical'].includes(v) },
    collapse: Boolean,
    backgroundColor: { type: String, default: '#ffffff' },
    textColor: { type: String, default: '#303133' },
    activeTextColor: { type: String, default: '#409eff' },
    defaultActive: String,
    defaultOpeneds: Array,
    uniqueOpened: Boolean,
    router: Boolean,
    collapseTransition: { type: Boolean, default: true }
  },
  data() {
    return { activeIndex: this.defaultActive, openedMenus: this.defaultOpeneds ? [...this.defaultOpeneds] : [] };
  },
  computed: {
    classes() {
      return ['w-menu', `w-menu--${this.mode}`, { 'w-menu--collapse': this.collapse }];
    },
    menuStyle() {
      return { backgroundColor: this.backgroundColor };
    }
  },
  methods: {
    handleSelect(index, indexPath) {
      this.activeIndex = index;
      this.$emit('select', index, indexPath);
    },
    handleOpen(index, indexPath) {
      if (this.uniqueOpened) {
        this.openedMenus = this.openedMenus.filter(i => indexPath.includes(i));
      }
      if (!this.openedMenus.includes(index)) {
        this.openedMenus.push(index);
      }
      this.$emit('open', index, indexPath);
    },
    handleClose(index, indexPath) {
      const i = this.openedMenus.indexOf(index);
      if (i > -1) this.openedMenus.splice(i, 1);
      this.$emit('close', index, indexPath);
    },
    isOpened(index) {
      return this.openedMenus.includes(index);
    }
  },
  render(h) {
    return h('ul', { class: this.classes, style: this.menuStyle, attrs: { role: 'menubar' } }, this.$slots.default);
  }
};

const WMenuItem = {
  name: 'WMenuItem',
  props: { index: { type: String, required: true }, disabled: Boolean },
  computed: {
    menu() {
      let parent = this.$parent;
      while (parent && parent.$options.name !== 'WMenu') parent = parent.$parent;
      return parent;
    },
    isActive() { return this.menu && this.menu.activeIndex === this.index; }
  },
  methods: {
    handleClick() {
      if (this.disabled) return;
      this.menu && this.menu.handleSelect(this.index, [this.index]);
    }
  },
  render(h) {
    return h('li', {
      class: ['w-menu-item', { 'is-active': this.isActive, 'is-disabled': this.disabled }],
      style: { color: this.isActive && this.menu ? this.menu.activeTextColor : (this.menu ? this.menu.textColor : '') },
      on: { click: this.handleClick },
      attrs: { role: 'menuitem' }
    }, this.$slots.default);
  }
};

const WSubMenu = {
  name: 'WSubMenu',
  props: { index: { type: String, required: true }, disabled: Boolean },
  data() { return { isOpen: false }; },
  computed: {
    menu() {
      let parent = this.$parent;
      while (parent && parent.$options.name !== 'WMenu') parent = parent.$parent;
      return parent;
    }
  },
  mounted() {
    if (this.menu && this.menu.isOpened(this.index)) this.isOpen = true;
  },
  methods: {
    handleClick() {
      if (this.disabled) return;
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.menu && this.menu.handleOpen(this.index, [this.index]);
      } else {
        this.menu && this.menu.handleClose(this.index, [this.index]);
      }
    }
  },
  render(h) {
    return h('li', { class: ['w-submenu', { 'is-opened': this.isOpen, 'is-disabled': this.disabled }] }, [
      h('div', { class: 'w-submenu__title', on: { click: this.handleClick } }, [
        this.$slots.title,
        h('i', { class: ['w-submenu__icon-arrow', this.isOpen ? 'is-opened' : ''] }, this.isOpen ? '▲' : '▼')
      ]),
      h('transition', { props: { name: 'w-submenu' } }, [
        h('ul', { class: 'w-submenu__content', directives: [{ name: 'show', value: this.isOpen }] }, this.$slots.default)
      ])
    ]);
  }
};

const WMenuItemGroup = {
  name: 'WMenuItemGroup',
  props: { title: String },
  render(h) {
    return h('li', { class: 'w-menu-item-group' }, [
      h('div', { class: 'w-menu-item-group__title' }, this.$slots.title || this.title),
      h('ul', this.$slots.default)
    ]);
  }
};

WMenu.install = function(Vue) {
  Vue.component(WMenu.name, WMenu);
  Vue.component(WMenuItem.name, WMenuItem);
  Vue.component(WSubMenu.name, WSubMenu);
  Vue.component(WMenuItemGroup.name, WMenuItemGroup);
};

export { WMenu, WMenuItem, WSubMenu, WMenuItemGroup };
export default WMenu;
