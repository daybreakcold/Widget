/**
 * Anchor 锚点组件
 */

const WAnchorLink = {
  name: 'WAnchorLink',
  inject: ['wAnchor'],
  props: {
    href: { type: String, required: true },
    title: String
  },
  computed: {
    isActive() {
      return this.wAnchor && this.wAnchor.activeLink === this.href;
    }
  },
  methods: {
    handleClick(e) {
      e.preventDefault();
      this.wAnchor && this.wAnchor.handleLinkClick(this.href);
      this.$emit('click', e, { href: this.href, title: this.title });
    }
  },
  render(h) {
    return h('div', { class: ['w-anchor-link', { 'is-active': this.isActive }] }, [
      h('a', {
        class: 'w-anchor-link__title',
        attrs: { href: this.href },
        on: { click: this.handleClick }
      }, this.$slots.default || this.title),
      this.$slots.subLinks
    ]);
  }
};

const WAnchor = {
  name: 'WAnchor',
  provide() { return { wAnchor: this }; },
  props: {
    affix: { type: Boolean, default: true },
    bounds: { type: Number, default: 5 },
    offsetTop: { type: Number, default: 0 },
    showInkInFixed: Boolean,
    targetOffset: Number,
    container: [String, Function]
  },
  data() {
    return { activeLink: '', links: [] };
  },
  computed: {
    containerElement() {
      if (!this.container) return window;
      if (typeof this.container === 'function') return this.container();
      return document.querySelector(this.container);
    }
  },
  mounted() {
    this.containerElement.addEventListener('scroll', this.handleScroll);
    this.$nextTick(this.handleScroll);
  },
  beforeDestroy() {
    this.containerElement.removeEventListener('scroll', this.handleScroll);
  },
  methods: {
    handleScroll() {
      const scrollTop = this.containerElement === window
        ? document.documentElement.scrollTop || document.body.scrollTop
        : this.containerElement.scrollTop;

      const anchors = this.$el.querySelectorAll('.w-anchor-link');
      let activeLink = '';

      anchors.forEach(anchor => {
        const link = anchor.querySelector('a');
        if (!link) return;
        const href = link.getAttribute('href');
        if (!href) return;

        const target = document.querySelector(href);
        if (!target) return;

        const top = target.offsetTop - this.offsetTop - this.bounds;
        if (scrollTop >= top) {
          activeLink = href;
        }
      });

      if (activeLink !== this.activeLink) {
        this.activeLink = activeLink;
        this.$emit('change', activeLink);
      }
    },
    handleLinkClick(href) {
      const target = document.querySelector(href);
      if (!target) return;

      const offset = this.targetOffset !== undefined ? this.targetOffset : this.offsetTop;
      const top = target.offsetTop - offset;

      if (this.containerElement === window) {
        window.scrollTo({ top, behavior: 'smooth' });
      } else {
        this.containerElement.scrollTo({ top, behavior: 'smooth' });
      }

      this.activeLink = href;
      this.$emit('click', { href });
    },
    scrollTo(href) {
      this.handleLinkClick(href);
    }
  },
  render(h) {
    const inkBall = h('span', {
      class: ['w-anchor__ink-ball', { 'is-visible': this.activeLink }]
    });

    return h('div', { class: ['w-anchor', { 'w-anchor--fixed': this.affix }] }, [
      h('div', { class: 'w-anchor__ink' }, [inkBall]),
      this.$slots.default
    ]);
  }
};

WAnchor.install = function(Vue) {
  Vue.component(WAnchor.name, WAnchor);
  Vue.component(WAnchorLink.name, WAnchorLink);
};

export { WAnchor, WAnchorLink };
export default WAnchor;
