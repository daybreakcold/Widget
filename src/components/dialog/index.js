/**
 * Dialog 对话框组件
 */

const WDialog = {
  name: 'WDialog',

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '提示'
    },
    width: {
      type: String,
      default: '50%'
    },
    fullscreen: Boolean,
    top: {
      type: String,
      default: '15vh'
    },
    modal: {
      type: Boolean,
      default: true
    },
    modalAppendToBody: {
      type: Boolean,
      default: true
    },
    appendToBody: Boolean,
    lockScroll: {
      type: Boolean,
      default: true
    },
    closeOnClickModal: {
      type: Boolean,
      default: true
    },
    closeOnPressEscape: {
      type: Boolean,
      default: true
    },
    showClose: {
      type: Boolean,
      default: true
    },
    beforeClose: Function,
    center: Boolean,
    destroyOnClose: Boolean,
    customClass: String
  },

  data() {
    return {
      closed: false,
      rendered: false
    };
  },

  computed: {
    dialogStyle() {
      const style = {};
      if (!this.fullscreen) {
        style.marginTop = this.top;
        if (this.width) {
          style.width = this.width;
        }
      }
      return style;
    }
  },

  watch: {
    visible(val) {
      if (val) {
        this.closed = false;
        this.rendered = true;
        this.$emit('open');
        if (this.lockScroll) {
          document.body.style.overflow = 'hidden';
        }
        if (this.appendToBody) {
          document.body.appendChild(this.$el);
        }
      } else {
        if (this.lockScroll) {
          document.body.style.overflow = '';
        }
        if (!this.closed) {
          this.$emit('close');
        }
      }
    }
  },

  mounted() {
    if (this.visible) {
      this.rendered = true;
      if (this.appendToBody) {
        document.body.appendChild(this.$el);
      }
    }
  },

  destroyed() {
    if (this.appendToBody && this.$el && this.$el.parentNode) {
      this.$el.parentNode.removeChild(this.$el);
    }
  },

  methods: {
    handleWrapperClick() {
      if (this.closeOnClickModal) {
        this.handleClose();
      }
    },

    handleClose() {
      if (typeof this.beforeClose === 'function') {
        this.beforeClose(this.hide);
      } else {
        this.hide();
      }
    },

    hide(cancel) {
      if (cancel !== false) {
        this.$emit('update:visible', false);
        this.$emit('close');
        this.closed = true;
      }
    },

    handleKeydown(e) {
      if (this.closeOnPressEscape && e.keyCode === 27) {
        this.handleClose();
      }
    },

    afterEnter() {
      this.$emit('opened');
    },

    afterLeave() {
      this.$emit('closed');
    }
  },

  render(h) {
    const header = h('div', { class: 'w-dialog__header' }, [
      this.$slots.title || h('span', { class: 'w-dialog__title' }, this.title),
      this.showClose ? h('button', {
        class: 'w-dialog__headerbtn',
        attrs: { type: 'button', 'aria-label': 'Close' },
        on: { click: this.handleClose }
      }, [h('span', { class: 'w-dialog__close' }, '×')]) : null
    ]);

    const body = h('div', { class: 'w-dialog__body' }, this.$slots.default);

    const footer = this.$slots.footer ? h('div', { class: 'w-dialog__footer' }, this.$slots.footer) : null;

    const dialog = h('div', {
      class: [
        'w-dialog',
        { 'is-fullscreen': this.fullscreen, 'is-center': this.center },
        this.customClass
      ],
      style: this.dialogStyle,
      ref: 'dialog'
    }, [header, body, footer]);

    const wrapper = h('div', {
      class: 'w-dialog__wrapper',
      directives: [{ name: 'show', value: this.visible }],
      on: { click: e => { if (e.target === e.currentTarget) this.handleWrapperClick(); } }
    }, [
      h('transition', {
        props: { name: 'dialog-fade' },
        on: { 'after-enter': this.afterEnter, 'after-leave': this.afterLeave }
      }, [this.destroyOnClose && this.closed ? null : (this.rendered ? dialog : null)])
    ]);

    return h('transition', { props: { name: 'dialog-fade' } }, [
      h('div', {
        directives: [{ name: 'show', value: this.visible }],
        on: { keydown: this.handleKeydown }
      }, [
        this.modal ? h('div', {
          class: 'w-dialog__overlay',
          on: { click: this.handleWrapperClick }
        }) : null,
        wrapper
      ])
    ]);
  }
};

WDialog.install = function(Vue) {
  Vue.component(WDialog.name, WDialog);
};

export default WDialog;
