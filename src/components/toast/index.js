/**
 * Toast 轻提示组件
 */

import { uuid } from '../../utils';

const ToastConstructor = {
  name: 'WToast',

  data() {
    return {
      visible: false,
      message: '',
      type: 'info',
      duration: 3000,
      position: 'top',
      icon: '',
      showClose: false,
      onClose: null
    };
  },

  computed: {
    classes() {
      return [
        'w-toast',
        `w-toast--${this.type}`,
        `w-toast--${this.position}`
      ];
    },

    iconName() {
      if (this.icon) return this.icon;
      const icons = {
        success: '✓',
        warning: '!',
        error: '×',
        info: 'i'
      };
      return icons[this.type] || '';
    }
  },

  watch: {
    visible(val) {
      if (val) {
        this.startTimer();
      }
    }
  },

  methods: {
    show() {
      this.visible = true;
    },

    close() {
      this.visible = false;
      if (typeof this.onClose === 'function') {
        this.onClose();
      }
      setTimeout(() => {
        this.$destroy();
        this.$el.parentNode && this.$el.parentNode.removeChild(this.$el);
      }, 300);
    },

    startTimer() {
      if (this.duration > 0) {
        setTimeout(() => {
          this.close();
        }, this.duration);
      }
    }
  },

  render(h) {
    return h('transition', { props: { name: 'w-toast-fade' } }, [
      h('div', {
        class: this.classes,
        directives: [{ name: 'show', value: this.visible }]
      }, [
        this.iconName ? h('span', { class: 'w-toast__icon' }, this.iconName) : null,
        h('span', { class: 'w-toast__content' }, this.message),
        this.showClose ? h('span', {
          class: 'w-toast__close',
          on: { click: this.close }
        }, '×') : null
      ])
    ]);
  }
};

let instance;
let instances = [];
let seed = 1;

const Toast = function(options = {}) {
  if (typeof options === 'string') {
    options = { message: options };
  }

  const id = 'toast_' + seed++;
  const userOnClose = options.onClose;

  options.onClose = function() {
    Toast.close(id, userOnClose);
  };

  const Vue = Toast._Vue;
  const ToastComponent = Vue.extend(ToastConstructor);
  instance = new ToastComponent({ data: options });
  instance.id = id;
  instance.$mount();
  document.body.appendChild(instance.$el);
  instance.show();

  instances.push(instance);
  return instance;
};

['success', 'warning', 'info', 'error'].forEach(type => {
  Toast[type] = (options = {}) => {
    if (typeof options === 'string') {
      options = { message: options };
    }
    options.type = type;
    return Toast(options);
  };
});

Toast.close = function(id, userOnClose) {
  const index = instances.findIndex(inst => inst.id === id);
  if (index > -1) {
    if (typeof userOnClose === 'function') {
      userOnClose();
    }
    instances.splice(index, 1);
  }
};

Toast.closeAll = function() {
  instances.forEach(inst => inst.close());
};

Toast.install = function(Vue) {
  Toast._Vue = Vue;
  Vue.prototype.$toast = Toast;
};

export default Toast;
