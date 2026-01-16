/**
 * Sidebar 侧边栏组件
 */

const WSidebarItem = {
  name: 'WSidebarItem',
  inject: ['wSidebar'],
  props: {
    title: String,
    disabled: Boolean,
    badge: [String, Number],
    dot: Boolean
  },
  computed: {
    isActive() {
      return this.wSidebar && this.wSidebar.activeKey === this.$vnode.key;
    }
  },
  methods: {
    onClick() {
      if (this.disabled) return;
      this.wSidebar && this.wSidebar.setActiveKey(this.$vnode.key);
      this.$emit('click');
    }
  },
  render(h) {
    const badge = (this.badge || this.dot) ? h('span', {
      class: ['w-sidebar-item__badge', { 'is-dot': this.dot }]
    }, this.dot ? '' : this.badge) : null;

    return h('div', {
      class: ['w-sidebar-item', { 'is-active': this.isActive, 'is-disabled': this.disabled }],
      on: { click: this.onClick }
    }, [
      h('span', { class: 'w-sidebar-item__text' }, this.$slots.default || this.title),
      badge
    ]);
  }
};

const WSidebar = {
  name: 'WSidebar',
  provide() { return { wSidebar: this }; },
  props: {
    value: { type: [String, Number], default: 0 }
  },
  data() {
    return { activeKey: this.value };
  },
  watch: {
    value(val) { this.activeKey = val; }
  },
  methods: {
    setActiveKey(key) {
      this.activeKey = key;
      this.$emit('input', key);
      this.$emit('change', key);
    }
  },
  render(h) {
    return h('div', { class: 'w-sidebar' }, this.$slots.default);
  }
};

WSidebar.install = function(Vue) {
  Vue.component(WSidebar.name, WSidebar);
  Vue.component(WSidebarItem.name, WSidebarItem);
};

export { WSidebar, WSidebarItem };
export default WSidebar;
