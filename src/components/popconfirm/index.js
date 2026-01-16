/**
 * Popconfirm 气泡确认框
 */

const WPopconfirm = {
  name: 'WPopconfirm',
  props: {
    title: String,
    confirmButtonText: { type: String, default: '确定' },
    cancelButtonText: { type: String, default: '取消' },
    confirmButtonType: { type: String, default: 'primary' },
    cancelButtonType: { type: String, default: 'text' },
    icon: { type: String, default: '?' },
    iconColor: { type: String, default: '#f90' },
    hideIcon: Boolean,
    disabled: Boolean
  },
  data() {
    return { visible: false };
  },
  methods: {
    show() {
      if (this.disabled) return;
      this.visible = true;
    },
    hide() { this.visible = false; },
    confirm() {
      this.$emit('confirm');
      this.hide();
    },
    cancel() {
      this.$emit('cancel');
      this.hide();
    },
    handleClickOutside(e) {
      if (!this.$el.contains(e.target)) this.hide();
    }
  },
  mounted() {
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  render(h) {
    const reference = h('span', {
      class: 'w-popconfirm__reference',
      on: { click: e => { e.stopPropagation(); this.show(); } }
    }, this.$slots.reference || this.$slots.default);

    const popover = this.visible ? h('div', { class: 'w-popconfirm__popper' }, [
      h('div', { class: 'w-popconfirm__main' }, [
        !this.hideIcon ? h('span', { class: 'w-popconfirm__icon', style: { color: this.iconColor } }, this.icon) : null,
        h('span', { class: 'w-popconfirm__title' }, this.$slots.title || this.title)
      ]),
      h('div', { class: 'w-popconfirm__action' }, [
        h('button', { class: `w-button w-button--${this.cancelButtonType} w-button--small`, on: { click: this.cancel } }, this.cancelButtonText),
        h('button', { class: `w-button w-button--${this.confirmButtonType} w-button--small`, on: { click: this.confirm } }, this.confirmButtonText)
      ])
    ]) : null;

    return h('div', { class: 'w-popconfirm', style: { position: 'relative', display: 'inline-block' } }, [reference, popover]);
  }
};

WPopconfirm.install = function(Vue) { Vue.component(WPopconfirm.name, WPopconfirm); };
export default WPopconfirm;
