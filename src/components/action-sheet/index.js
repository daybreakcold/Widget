/**
 * ActionSheet 动作面板
 */

const WActionSheet = {
  name: 'WActionSheet',
  props: {
    value: Boolean,
    actions: { type: Array, default: () => [] },
    title: String,
    description: String,
    cancelText: String,
    closeOnClickAction: { type: Boolean, default: true },
    closeOnClickOverlay: { type: Boolean, default: true },
    round: { type: Boolean, default: true },
    safeAreaInsetBottom: { type: Boolean, default: true }
  },
  computed: {
    visible: {
      get() { return this.value; },
      set(val) { this.$emit('input', val); }
    }
  },
  methods: {
    close() { this.visible = false; this.$emit('close'); },
    onClickOverlay() { if (this.closeOnClickOverlay) this.close(); this.$emit('click-overlay'); },
    onSelectAction(action, index) {
      if (action.disabled || action.loading) return;
      action.callback && action.callback(action);
      this.$emit('select', action, index);
      if (this.closeOnClickAction) this.close();
    },
    onCancel() { this.close(); this.$emit('cancel'); }
  },
  render(h) {
    if (!this.visible) return null;

    const overlay = h('div', { class: 'w-action-sheet__overlay', on: { click: this.onClickOverlay } });

    const header = (this.title || this.description)
      ? h('div', { class: 'w-action-sheet__header' }, [
          this.title ? h('h3', { class: 'w-action-sheet__title' }, this.title) : null,
          this.description ? h('p', { class: 'w-action-sheet__description' }, this.description) : null
        ])
      : null;

    const content = this.$slots.default || this.actions.map((action, index) =>
      h('button', {
        class: ['w-action-sheet__item', { 'is-disabled': action.disabled, 'is-loading': action.loading }],
        style: action.color ? { color: action.color } : {},
        key: index,
        on: { click: () => this.onSelectAction(action, index) }
      }, [
        action.loading
          ? h('span', { class: 'w-action-sheet__loading' })
          : [action.name, action.subname ? h('span', { class: 'w-action-sheet__subname' }, action.subname) : null]
      ])
    );

    const cancelBtn = this.cancelText
      ? h('div', { class: 'w-action-sheet__gap' }, [
          h('button', { class: 'w-action-sheet__cancel', on: { click: this.onCancel } }, this.cancelText)
        ])
      : null;

    return h('div', { class: 'w-action-sheet' }, [
      overlay,
      h('div', { class: ['w-action-sheet__content', { 'is-round': this.round, 'safe-area-inset-bottom': this.safeAreaInsetBottom }] }, [
        header, h('div', { class: 'w-action-sheet__list' }, content), cancelBtn
      ])
    ]);
  }
};

WActionSheet.install = function(Vue) { Vue.component(WActionSheet.name, WActionSheet); };
export default WActionSheet;
