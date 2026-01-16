/**
 * Message 消息提示组件
 */

const MessageConstructor = {
  name: 'WMessage',

  data() {
    return {
      visible: false,
      message: '',
      type: 'info',
      duration: 3000,
      showClose: false,
      center: false,
      dangerouslyUseHTMLString: false,
      onClose: null,
      offset: 20,
      verticalOffset: 20
    };
  },

  computed: {
    classes() {
      return [
        'w-message',
        `w-message--${this.type}`,
        { 'is-center': this.center, 'is-closable': this.showClose }
      ];
    },

    iconName() {
      const icons = {
        success: '✓',
        warning: '!',
        error: '×',
        info: 'i'
      };
      return icons[this.type] || 'i';
    },

    positionStyle() {
      return {
        top: `${this.verticalOffset}px`
      };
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
    },

    startTimer() {
      if (this.duration > 0) {
        this.timer = setTimeout(() => {
          this.close();
        }, this.duration);
      }
    },

    clearTimer() {
      clearTimeout(this.timer);
    },

    handleAfterLeave() {
      this.$destroy();
      this.$el.parentNode && this.$el.parentNode.removeChild(this.$el);
    }
  },

  render(h) {
    return h('transition', {
      props: { name: 'w-message-fade' },
      on: { 'after-leave': this.handleAfterLeave }
    }, [
      h('div', {
        class: this.classes,
        style: this.positionStyle,
        directives: [{ name: 'show', value: this.visible }],
        on: {
          mouseenter: this.clearTimer,
          mouseleave: this.startTimer
        }
      }, [
        h('span', { class: 'w-message__icon' }, this.iconName),
        this.dangerouslyUseHTMLString
          ? h('p', { class: 'w-message__content', domProps: { innerHTML: this.message } })
          : h('p', { class: 'w-message__content' }, this.message),
        this.showClose ? h('span', {
          class: 'w-message__close',
          on: { click: this.close }
        }, '×') : null
      ])
    ]);
  }
};

let instances = [];
let seed = 1;

const Message = function(options = {}) {
  if (typeof options === 'string') {
    options = { message: options };
  }

  const id = 'message_' + seed++;
  const userOnClose = options.onClose;

  options.onClose = function() {
    Message.close(id, userOnClose);
  };

  const Vue = Message._Vue;
  const MessageComponent = Vue.extend(MessageConstructor);
  const instance = new MessageComponent({ data: options });
  instance.id = id;

  // 计算垂直偏移
  let verticalOffset = options.offset || 20;
  instances.forEach(item => {
    verticalOffset += item.$el.offsetHeight + 16;
  });
  instance.verticalOffset = verticalOffset;

  instance.$mount();
  document.body.appendChild(instance.$el);
  instance.show();

  instances.push(instance);
  return instance;
};

['success', 'warning', 'info', 'error'].forEach(type => {
  Message[type] = (options = {}) => {
    if (typeof options === 'string') {
      options = { message: options };
    }
    options.type = type;
    return Message(options);
  };
});

Message.close = function(id, userOnClose) {
  const index = instances.findIndex(inst => inst.id === id);
  if (index === -1) return;

  const instance = instances[index];
  if (typeof userOnClose === 'function') {
    userOnClose(instance);
  }

  const removedHeight = instance.$el.offsetHeight;
  instances.splice(index, 1);

  // 重新计算后续消息的位置
  for (let i = index; i < instances.length; i++) {
    instances[i].verticalOffset -= removedHeight + 16;
  }
};

Message.closeAll = function() {
  for (let i = instances.length - 1; i >= 0; i--) {
    instances[i].close();
  }
};

Message.install = function(Vue) {
  Message._Vue = Vue;
  Vue.prototype.$message = Message;
};

export default Message;
