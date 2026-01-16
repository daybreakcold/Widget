/**
 * Breadcrumb 面包屑组件
 */

const WBreadcrumb = {
  name: 'WBreadcrumb',
  props: {
    separator: { type: String, default: '/' },
    separatorClass: String
  },
  render(h) {
    return h('div', { class: 'w-breadcrumb', attrs: { 'aria-label': 'Breadcrumb', role: 'navigation' } }, this.$slots.default);
  }
};

const WBreadcrumbItem = {
  name: 'WBreadcrumbItem',
  props: { to: [String, Object], replace: Boolean },
  computed: {
    breadcrumb() {
      let parent = this.$parent;
      while (parent && parent.$options.name !== 'WBreadcrumb') parent = parent.$parent;
      return parent;
    },
    separator() { return this.breadcrumb ? this.breadcrumb.separator : '/'; },
    separatorClass() { return this.breadcrumb ? this.breadcrumb.separatorClass : ''; }
  },
  methods: {
    handleClick() {
      if (!this.to || !this.$router) return;
      this.replace ? this.$router.replace(this.to) : this.$router.push(this.to);
    }
  },
  render(h) {
    return h('span', { class: 'w-breadcrumb__item' }, [
      h('span', {
        class: ['w-breadcrumb__inner', { 'is-link': !!this.to }],
        attrs: { role: 'link' },
        on: { click: this.handleClick }
      }, this.$slots.default),
      this.separatorClass
        ? h('i', { class: ['w-breadcrumb__separator', this.separatorClass] })
        : h('span', { class: 'w-breadcrumb__separator' }, this.separator)
    ]);
  }
};

WBreadcrumb.install = function(Vue) {
  Vue.component(WBreadcrumb.name, WBreadcrumb);
  Vue.component(WBreadcrumbItem.name, WBreadcrumbItem);
};

export { WBreadcrumb, WBreadcrumbItem };
export default WBreadcrumb;
