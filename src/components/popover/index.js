/**
 * Popover 弹出框组件
 */

const WPopover = {
  name: 'WPopover',
  props: {
    trigger: { type: String, default: 'click', validator: v => ['click', 'hover', 'focus', 'manual'].includes(v) },
    title: String,
    content: String,
    width: [String, Number],
    placement: { type: String, default: 'top' },
    disabled: Boolean,
    value: Boolean,
    offset: { type: Number, default: 0 },
    transition: { type: String, default: 'fade' },
    popperClass: String,
    openDelay: { type: Number, default: 0 },
    closeDelay: { type: Number, default: 200 }
  },
  data() {
    return { visible: this.value || false, timeout: null };
  },
  computed: {
    style() {
      const style = {};
      if (this.width) style.width = typeof this.width === 'number' ? this.width + 'px' : this.width;
      return style;
    },
    placementStyle() {
      const styles = {
        top: { bottom: '100%', left: '50%', transform: 'translateX(-50%)', marginBottom: '10px' },
        'top-start': { bottom: '100%', left: '0', marginBottom: '10px' },
        'top-end': { bottom: '100%', right: '0', marginBottom: '10px' },
        bottom: { top: '100%', left: '50%', transform: 'translateX(-50%)', marginTop: '10px' },
        'bottom-start': { top: '100%', left: '0', marginTop: '10px' },
        'bottom-end': { top: '100%', right: '0', marginTop: '10px' },
        left: { right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: '10px' },
        'left-start': { right: '100%', top: '0', marginRight: '10px' },
        'left-end': { right: '100%', bottom: '0', marginRight: '10px' },
        right: { left: '100%', top: '50%', transform: 'translateY(-50%)', marginLeft: '10px' },
        'right-start': { left: '100%', top: '0', marginLeft: '10px' },
        'right-end': { left: '100%', bottom: '0', marginLeft: '10px' }
      };
      return styles[this.placement] || styles.top;
    }
  },
  watch: {
    value(val) { this.visible = val; },
    visible(val) { this.$emit('input', val); }
  },
  methods: {
    show() {
      if (this.disabled) return;
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => { this.visible = true; }, this.openDelay);
    },
    hide() {
      clearTimeout(this.timeout);
      this.timeout = setTimeout(() => { this.visible = false; }, this.closeDelay);
    },
    toggle() { this.visible ? this.hide() : this.show(); },
    handleClickOutside(e) {
      if (!this.$el.contains(e.target)) this.hide();
    }
  },
  mounted() {
    if (this.trigger === 'click') {
      document.addEventListener('click', this.handleClickOutside);
    }
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleClickOutside);
  },
  render(h) {
    const triggerEvents = {
      click: { click: e => { e.stopPropagation(); this.toggle(); } },
      hover: { mouseenter: this.show, mouseleave: this.hide },
      focus: { focus: this.show, blur: this.hide },
      manual: {}
    };

    const reference = h('span', {
      class: 'w-popover__reference',
      on: triggerEvents[this.trigger]
    }, this.$slots.reference || this.$slots.default);

    const popover = this.visible ? h('div', {
      class: ['w-popover__popper', this.popperClass],
      style: { ...this.style, ...this.placementStyle, position: 'absolute' },
      on: this.trigger === 'hover' ? { mouseenter: this.show, mouseleave: this.hide } : {}
    }, [
      this.title ? h('div', { class: 'w-popover__title' }, this.title) : null,
      h('div', { class: 'w-popover__content' }, this.$slots.content || this.content)
    ]) : null;

    return h('div', { class: 'w-popover', style: { position: 'relative', display: 'inline-block' } }, [reference, popover]);
  }
};

WPopover.install = function(Vue) { Vue.component(WPopover.name, WPopover); };
export default WPopover;
