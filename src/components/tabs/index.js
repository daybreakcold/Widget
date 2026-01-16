/**
 * Tabs 标签页组件
 */

const WTabs = {
  name: 'WTabs',
  props: {
    value: [String, Number],
    type: { type: String, default: '', validator: v => ['', 'card', 'border-card'].includes(v) },
    closable: Boolean,
    addable: Boolean,
    editable: Boolean,
    tabPosition: { type: String, default: 'top', validator: v => ['top', 'right', 'bottom', 'left'].includes(v) },
    stretch: Boolean,
    beforeLeave: Function
  },
  data() { return { currentName: this.value || '0', panes: [] }; },
  computed: {
    classes() {
      return ['w-tabs', `w-tabs--${this.tabPosition}`, { [`w-tabs--${this.type}`]: this.type }];
    }
  },
  watch: {
    value(val) { this.currentName = val; }
  },
  methods: {
    updatePanes() {
      this.panes = this.$children.filter(child => child.$options.name === 'WTabPane');
    },
    async handleTabClick(pane, e) {
      if (pane.disabled) return;
      const newName = pane.name || String(this.panes.indexOf(pane));
      if (this.beforeLeave) {
        const before = this.beforeLeave(newName, this.currentName);
        if (before === false) return;
        if (before instanceof Promise) {
          try { await before; } catch { return; }
        }
      }
      this.currentName = newName;
      this.$emit('input', newName);
      this.$emit('tab-click', pane, e);
    },
    handleTabRemove(pane, e) {
      e.stopPropagation();
      const name = pane.name || String(this.panes.indexOf(pane));
      this.$emit('tab-remove', name);
      this.$emit('edit', name, 'remove');
    },
    handleTabAdd() {
      this.$emit('tab-add');
      this.$emit('edit', null, 'add');
    }
  },
  mounted() { this.updatePanes(); },
  render(h) {
    const navItems = this.panes.map((pane, index) => {
      const name = pane.name || String(index);
      const isActive = name === this.currentName;
      const isClosable = this.closable || pane.closable;
      return h('div', {
        class: ['w-tabs__item', { 'is-active': isActive, 'is-disabled': pane.disabled, 'is-closable': isClosable }],
        key: name,
        on: { click: e => this.handleTabClick(pane, e) }
      }, [
        pane.label || pane.$slots.label,
        isClosable && !pane.disabled ? h('span', { class: 'w-tabs__close', on: { click: e => this.handleTabRemove(pane, e) } }, '×') : null
      ]);
    });

    const nav = h('div', { class: 'w-tabs__header' }, [
      h('div', { class: ['w-tabs__nav-wrap', { 'is-stretch': this.stretch }] }, [
        h('div', { class: 'w-tabs__nav' }, navItems)
      ]),
      (this.addable || this.editable) ? h('span', { class: 'w-tabs__new-tab', on: { click: this.handleTabAdd } }, '+') : null
    ]);

    const content = h('div', { class: 'w-tabs__content' }, this.$slots.default);

    return h('div', { class: this.classes }, [nav, content]);
  }
};

const WTabPane = {
  name: 'WTabPane',
  props: {
    label: String,
    name: [String, Number],
    disabled: Boolean,
    closable: Boolean,
    lazy: Boolean
  },
  data() { return { loaded: false }; },
  computed: {
    tabs() {
      let parent = this.$parent;
      while (parent && parent.$options.name !== 'WTabs') parent = parent.$parent;
      return parent;
    },
    index() { return this.tabs ? this.tabs.panes.indexOf(this) : -1; },
    isActive() {
      const name = this.name || String(this.index);
      return this.tabs && this.tabs.currentName === name;
    }
  },
  watch: {
    isActive(val) { if (val) this.loaded = true; }
  },
  mounted() {
    if (this.tabs) this.tabs.updatePanes();
    if (this.isActive) this.loaded = true;
  },
  destroyed() {
    if (this.tabs) this.tabs.updatePanes();
  },
  render(h) {
    const shouldRender = !this.lazy || this.loaded || this.isActive;
    return shouldRender ? h('div', {
      class: 'w-tab-pane',
      directives: [{ name: 'show', value: this.isActive }],
      attrs: { role: 'tabpanel' }
    }, this.$slots.default) : null;
  }
};

WTabs.install = function(Vue) {
  Vue.component(WTabs.name, WTabs);
  Vue.component(WTabPane.name, WTabPane);
};

export { WTabs, WTabPane };
export default WTabs;
