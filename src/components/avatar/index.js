/**
 * Avatar 头像组件
 */

const WAvatar = {
  name: 'WAvatar',

  props: {
    size: {
      type: [Number, String],
      default: 'default',
      validator: v => typeof v === 'number' || ['small', 'default', 'large'].includes(v)
    },
    shape: {
      type: String,
      default: 'circle',
      validator: v => ['circle', 'square'].includes(v)
    },
    src: String,
    srcSet: String,
    alt: String,
    icon: String,
    fit: {
      type: String,
      default: 'cover'
    }
  },

  data() {
    return {
      isImageExist: true
    };
  },

  computed: {
    classes() {
      return [
        'w-avatar',
        typeof this.size === 'string' ? `w-avatar--${this.size}` : '',
        `w-avatar--${this.shape}`
      ];
    },

    sizeStyle() {
      if (typeof this.size === 'number') {
        return {
          width: `${this.size}px`,
          height: `${this.size}px`,
          lineHeight: `${this.size}px`,
          fontSize: `${this.size / 2}px`
        };
      }
      return {};
    }
  },

  watch: {
    src() {
      this.isImageExist = true;
    }
  },

  methods: {
    handleError(e) {
      this.isImageExist = false;
      this.$emit('error', e);
    }
  },

  render(h) {
    let content;

    if (this.src && this.isImageExist) {
      content = h('img', {
        class: 'w-avatar__image',
        style: { objectFit: this.fit },
        attrs: {
          src: this.src,
          srcset: this.srcSet,
          alt: this.alt
        },
        on: {
          error: this.handleError
        }
      });
    } else if (this.icon) {
      content = h('i', { class: ['w-avatar__icon', this.icon] });
    } else if (this.$slots.default) {
      content = h('span', { class: 'w-avatar__text' }, this.$slots.default);
    }

    return h('span', {
      class: this.classes,
      style: this.sizeStyle
    }, [content]);
  }
};

// 头像组
const WAvatarGroup = {
  name: 'WAvatarGroup',

  props: {
    size: [Number, String],
    max: Number,
    maxStyle: Object
  },

  render(h) {
    const children = this.$slots.default || [];
    const avatars = children.filter(vnode => vnode.componentOptions);

    let displayAvatars = avatars;
    let surplus = 0;

    if (this.max && avatars.length > this.max) {
      displayAvatars = avatars.slice(0, this.max);
      surplus = avatars.length - this.max;
    }

    const surplusNode = surplus ? h('span', {
      class: 'w-avatar w-avatar--circle w-avatar__surplus',
      style: this.maxStyle
    }, `+${surplus}`) : null;

    return h('div', { class: 'w-avatar-group' }, [
      ...displayAvatars,
      surplusNode
    ]);
  }
};

WAvatar.install = function(Vue) {
  Vue.component(WAvatar.name, WAvatar);
  Vue.component(WAvatarGroup.name, WAvatarGroup);
};

export { WAvatar, WAvatarGroup };
export default WAvatar;
