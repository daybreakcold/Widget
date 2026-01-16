/**
 * Confirm 确认对话框
 */

const MessageBox = function(options = {}) {
  return new Promise((resolve, reject) => {
    if (typeof options === 'string') options = { message: options };

    const defaults = {
      title: '提示',
      message: '',
      type: '',
      showClose: true,
      showCancelButton: false,
      showConfirmButton: true,
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      closeOnClickModal: true,
      closeOnPressEscape: true,
      distinguishCancelAndClose: false
    };

    const config = { ...defaults, ...options, resolve, reject };

    // In a real implementation, this would create a Vue instance
    // For now, we use native confirm as fallback
    if (config.showCancelButton) {
      const result = window.confirm(config.message);
      if (result) {
        resolve({ value: true, action: 'confirm' });
      } else {
        reject({ action: 'cancel' });
      }
    } else {
      window.alert(config.message);
      resolve({ value: true, action: 'confirm' });
    }
  });
};

MessageBox.alert = function(message, title, options = {}) {
  if (typeof title === 'object') { options = title; title = ''; }
  return MessageBox({ ...options, title: title || '提示', message, showCancelButton: false });
};

MessageBox.confirm = function(message, title, options = {}) {
  if (typeof title === 'object') { options = title; title = ''; }
  return MessageBox({ ...options, title: title || '提示', message, showCancelButton: true });
};

MessageBox.prompt = function(message, title, options = {}) {
  if (typeof title === 'object') { options = title; title = ''; }
  return new Promise((resolve, reject) => {
    const result = window.prompt(message);
    if (result !== null) {
      resolve({ value: result, action: 'confirm' });
    } else {
      reject({ action: 'cancel' });
    }
  });
};

// Vue component for rendering message box
const WMessageBox = {
  name: 'WMessageBox',
  props: {
    visible: Boolean,
    title: { type: String, default: '提示' },
    message: String,
    type: { type: String, default: '' },
    showClose: { type: Boolean, default: true },
    showCancelButton: Boolean,
    showConfirmButton: { type: Boolean, default: true },
    confirmButtonText: { type: String, default: '确定' },
    cancelButtonText: { type: String, default: '取消' },
    confirmButtonType: { type: String, default: 'primary' },
    cancelButtonType: { type: String, default: 'default' }
  },
  computed: {
    typeIcon() {
      const icons = { success: '✓', warning: '!', info: 'i', error: '×' };
      return this.type ? icons[this.type] : '';
    }
  },
  methods: {
    handleConfirm() {
      this.$emit('confirm');
      this.$emit('update:visible', false);
    },
    handleCancel() {
      this.$emit('cancel');
      this.$emit('update:visible', false);
    },
    handleClose() {
      this.$emit('close');
      this.$emit('update:visible', false);
    }
  },
  render(h) {
    if (!this.visible) return null;

    const header = h('div', { class: 'w-message-box__header' }, [
      h('div', { class: 'w-message-box__title' }, this.title),
      this.showClose ? h('span', { class: 'w-message-box__close', on: { click: this.handleClose } }, '×') : null
    ]);

    const content = h('div', { class: 'w-message-box__content' }, [
      this.typeIcon ? h('div', { class: ['w-message-box__icon', `is-${this.type}`] }, this.typeIcon) : null,
      h('div', { class: 'w-message-box__message' }, this.$slots.default || this.message)
    ]);

    const footer = h('div', { class: 'w-message-box__footer' }, [
      this.showCancelButton ? h('button', { class: 'w-button w-button--default', on: { click: this.handleCancel } }, this.cancelButtonText) : null,
      this.showConfirmButton ? h('button', { class: 'w-button w-button--primary', on: { click: this.handleConfirm } }, this.confirmButtonText) : null
    ]);

    return h('div', { class: 'w-message-box__wrapper' }, [
      h('div', { class: 'w-message-box__overlay', on: { click: this.handleClose } }),
      h('div', { class: 'w-message-box' }, [header, content, footer])
    ]);
  }
};

MessageBox.install = function(Vue) {
  Vue.component(WMessageBox.name, WMessageBox);
  Vue.prototype.$msgbox = MessageBox;
  Vue.prototype.$alert = MessageBox.alert;
  Vue.prototype.$confirm = MessageBox.confirm;
  Vue.prototype.$prompt = MessageBox.prompt;
};

export { MessageBox, WMessageBox };
export default MessageBox;
