/**
 * Result 结果页组件
 */

const WResult = {
  name: 'WResult',
  props: {
    status: { type: String, default: 'info', validator: v => ['success', 'error', 'warning', 'info', '404', '403', '500'].includes(v) },
    title: String,
    subTitle: String
  },
  computed: {
    iconClass() {
      return `w-result__icon is-${this.status}`;
    },
    icon() {
      const icons = {
        success: '✓',
        error: '×',
        warning: '!',
        info: 'i',
        '404': '404',
        '403': '403',
        '500': '500'
      };
      return icons[this.status];
    }
  },
  render(h) {
    const icon = this.$slots.icon
      ? h('div', { class: 'w-result__icon-wrapper' }, this.$slots.icon)
      : h('div', { class: this.iconClass }, [
          h('span', { class: 'w-result__icon-text' }, this.icon)
        ]);

    const title = (this.title || this.$slots.title)
      ? h('div', { class: 'w-result__title' }, this.$slots.title || this.title)
      : null;

    const subTitle = (this.subTitle || this.$slots.subTitle)
      ? h('div', { class: 'w-result__subtitle' }, this.$slots.subTitle || this.subTitle)
      : null;

    const extra = this.$slots.extra
      ? h('div', { class: 'w-result__extra' }, this.$slots.extra)
      : null;

    return h('div', { class: 'w-result' }, [icon, title, subTitle, extra]);
  }
};

WResult.install = function(Vue) { Vue.component(WResult.name, WResult); };
export default WResult;
