/**
 * Alert 警告提示组件
 */

const WAlert = {
  name: 'WAlert',
  props: {
    type: { type: String, default: 'info', validator: v => ['success', 'warning', 'info', 'error'].includes(v) },
    title: String,
    description: String,
    closable: { type: Boolean, default: true },
    closeText: String,
    showIcon: Boolean,
    center: Boolean,
    effect: { type: String, default: 'light', validator: v => ['light', 'dark'].includes(v) }
  },
  data() {
    return { visible: true };
  },
  computed: {
    typeIcon() {
      const icons = { success: '✓', warning: '!', info: 'i', error: '×' };
      return icons[this.type];
    },
    classes() {
      return [
        'w-alert',
        `w-alert--${this.type}`,
        `is-${this.effect}`,
        { 'is-center': this.center, 'w-alert--with-description': this.description || this.$slots.default }
      ];
    }
  },
  methods: {
    close() {
      this.visible = false;
      this.$emit('close');
    }
  },
  render(h) {
    if (!this.visible) return null;

    const icon = this.showIcon ? h('i', { class: ['w-alert__icon', `w-alert__icon--${this.type}`] }, this.typeIcon) : null;

    const title = h('span', { class: 'w-alert__title' }, this.$slots.title || this.title);

    const description = (this.description || this.$slots.default)
      ? h('p', { class: 'w-alert__description' }, this.$slots.default || this.description)
      : null;

    const closeBtn = this.closable
      ? h('span', { class: 'w-alert__close', on: { click: this.close } }, this.closeText || '×')
      : null;

    return h('div', { class: this.classes, attrs: { role: 'alert' } }, [
      icon,
      h('div', { class: 'w-alert__content' }, [title, description]),
      closeBtn
    ]);
  }
};

WAlert.install = function(Vue) { Vue.component(WAlert.name, WAlert); };
export default WAlert;
