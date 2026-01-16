/**
 * Notification 通知组件
 */

let notificationInstance = null;
let seed = 1;
const instances = [];

const Notification = function(options = {}) {
  if (typeof options === 'string') options = { message: options };

  const id = 'notification_' + seed++;
  const position = options.position || 'top-right';
  const userOnClose = options.onClose;

  options.onClose = function() {
    Notification.close(id, userOnClose);
  };

  const instance = {
    id,
    position,
    type: options.type || 'info',
    title: options.title || '',
    message: options.message || '',
    duration: options.duration !== undefined ? options.duration : 4500,
    showClose: options.showClose !== false,
    onClose: options.onClose,
    offset: options.offset || 0,
    visible: true
  };

  // Calculate vertical offset
  let verticalOffset = options.offset || 0;
  instances.filter(item => item.position === position).forEach(item => {
    verticalOffset += (item.height || 80) + 16;
  });
  instance.verticalOffset = verticalOffset;

  instances.push(instance);

  // Auto close
  if (instance.duration > 0) {
    instance.timer = setTimeout(() => {
      Notification.close(id);
    }, instance.duration);
  }

  return instance;
};

['success', 'warning', 'info', 'error'].forEach(type => {
  Notification[type] = options => {
    if (typeof options === 'string') options = { message: options };
    options.type = type;
    return Notification(options);
  };
});

Notification.close = function(id, userOnClose) {
  const index = instances.findIndex(instance => instance.id === id);
  if (index === -1) return;

  const instance = instances[index];
  if (typeof userOnClose === 'function') userOnClose(instance);

  const position = instance.position;
  const removedHeight = instance.height || 80;
  instances.splice(index, 1);

  // Update positions
  const len = instances.length;
  if (len < 1) return;

  for (let i = index; i < len; i++) {
    if (instances[i].position === position) {
      instances[i].verticalOffset -= removedHeight + 16;
    }
  }
};

Notification.closeAll = function() {
  instances.forEach(instance => {
    if (instance.timer) clearTimeout(instance.timer);
  });
  instances.length = 0;
};

// Vue component for rendering notifications
const WNotification = {
  name: 'WNotification',
  props: {
    type: { type: String, default: 'info' },
    title: String,
    message: String,
    showClose: { type: Boolean, default: true },
    position: { type: String, default: 'top-right' },
    duration: { type: Number, default: 4500 },
    offset: { type: Number, default: 0 }
  },
  data() {
    return { visible: true };
  },
  computed: {
    typeIcon() {
      const icons = { success: '✓', warning: '!', info: 'i', error: '×' };
      return icons[this.type] || icons.info;
    },
    positionStyle() {
      const style = {};
      if (this.position.includes('top')) style.top = this.offset + 'px';
      else style.bottom = this.offset + 'px';
      if (this.position.includes('right')) style.right = '16px';
      else style.left = '16px';
      return style;
    }
  },
  mounted() {
    if (this.duration > 0) {
      setTimeout(() => this.close(), this.duration);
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
    return h('div', { class: ['w-notification', `w-notification--${this.type}`, `is-${this.position}`], style: this.positionStyle }, [
      h('div', { class: 'w-notification__icon' }, this.typeIcon),
      h('div', { class: 'w-notification__content' }, [
        this.title ? h('div', { class: 'w-notification__title' }, this.title) : null,
        h('div', { class: 'w-notification__message' }, this.$slots.default || this.message)
      ]),
      this.showClose ? h('span', { class: 'w-notification__close', on: { click: this.close } }, '×') : null
    ]);
  }
};

Notification.install = function(Vue) {
  Vue.component(WNotification.name, WNotification);
  Vue.prototype.$notify = Notification;
};

export { Notification, WNotification };
export default Notification;
