/**
 * Tabbar 标签栏组件
 */

const WTabbarItem = {
  name: 'WTabbarItem',
  inject: ['wTabbar'],
  props: {
    name: [String, Number],
    icon: String,
    dot: Boolean,
    badge: [String, Number],
    url: String,
    to: [String, Object],
    replace: Boolean
  },
  computed: {
    active() {
      const name = this.name !== undefined ? this.name : this.$vnode.key;
      return this.wTabbar && this.wTabbar.value === name;
    },
    itemStyle() {
      if (!this.active) return {};
      return { color: this.wTabbar.activeColor };
    }
  },
  methods: {
    onClick() {
      if (this.wTabbar) {
        const name = this.name !== undefined ? this.name : this.$vnode.key;
        this.wTabbar.setActive(name);
      }
      if (this.url) {
        this.replace ? location.replace(this.url) : (location.href = this.url);
      } else if (this.to && this.$router) {
        this.replace ? this.$router.replace(this.to) : this.$router.push(this.to);
      }
    }
  },
  render(h) {
    const badge = (this.badge || this.dot)
      ? h('span', { class: ['w-tabbar-item__badge', { 'is-dot': this.dot }] }, this.dot ? '' : this.badge)
      : null;

    const icon = (this.icon || this.$slots.icon)
      ? h('div', { class: 'w-tabbar-item__icon' }, [
          this.$slots.icon || h('i', { class: this.icon }),
          badge
        ])
      : null;

    const text = this.$slots.default
      ? h('div', { class: 'w-tabbar-item__text' }, this.$slots.default)
      : null;

    return h('div', {
      class: ['w-tabbar-item', { 'is-active': this.active }],
      style: this.itemStyle,
      on: { click: this.onClick }
    }, [icon, text]);
  }
};

const WTabbar = {
  name: 'WTabbar',
  provide() { return { wTabbar: this }; },
  props: {
    value: { type: [String, Number], default: 0 },
    fixed: Boolean,
    border: { type: Boolean, default: true },
    zIndex: { type: Number, default: 1 },
    activeColor: { type: String, default: '#1989fa' },
    inactiveColor: { type: String, default: '#7d7e80' },
    placeholder: Boolean,
    safeAreaInsetBottom: Boolean
  },
  methods: {
    setActive(name) {
      if (name !== this.value) {
        this.$emit('input', name);
        this.$emit('change', name);
      }
    }
  },
  render(h) {
    const tabbar = h('div', {
      class: ['w-tabbar', { 'w-tabbar--fixed': this.fixed, 'w-tabbar--border': this.border, 'safe-area-inset-bottom': this.safeAreaInsetBottom }],
      style: { zIndex: this.zIndex, '--w-tabbar-inactive-color': this.inactiveColor }
    }, this.$slots.default);

    if (this.fixed && this.placeholder) {
      return h('div', { class: 'w-tabbar__placeholder' }, [tabbar]);
    }
    return tabbar;
  }
};

WTabbar.install = function(Vue) {
  Vue.component(WTabbar.name, WTabbar);
  Vue.component(WTabbarItem.name, WTabbarItem);
};

export { WTabbar, WTabbarItem };
export default WTabbar;
