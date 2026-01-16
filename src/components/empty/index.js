/**
 * Empty 空状态组件
 */

const WEmpty = {
  name: 'WEmpty',

  props: {
    image: String,
    imageSize: Number,
    description: {
      type: String,
      default: '暂无数据'
    }
  },

  computed: {
    imageStyle() {
      return this.imageSize ? { width: `${this.imageSize}px` } : {};
    }
  },

  render(h) {
    const image = this.$slots.image || h('div', {
      class: 'w-empty__image',
      style: this.imageStyle
    }, [
      this.image ? h('img', { attrs: { src: this.image } }) : h('svg', {
        attrs: { viewBox: '0 0 64 41', xmlns: 'http://www.w3.org/2000/svg' }
      }, [
        h('g', { attrs: { transform: 'translate(0 1)', fill: 'none', 'fill-rule': 'evenodd' } }, [
          h('ellipse', { attrs: { fill: '#F5F5F5', cx: '32', cy: '33', rx: '32', ry: '7' } }),
          h('g', { attrs: { 'fill-rule': 'nonzero', stroke: '#D9D9D9' } }, [
            h('path', { attrs: { d: 'M55 12.76L44.854 1.258C44.367.474 43.656 0 42.907 0H21.093c-.749 0-1.46.474-1.947 1.257L9 12.761V22h46v-9.24z' } }),
            h('path', { attrs: { d: 'M41.613 15.931c0-1.605.994-2.93 2.227-2.931H55v18.137C55 33.26 53.68 35 52.05 35H11.95C10.32 35 9 33.259 9 31.137V13h11.16c1.233 0 2.227 1.323 2.227 2.928v.022c0 1.605 1.005 2.901 2.237 2.901h14.752c1.232 0 2.237-1.308 2.237-2.913v-.007z', fill: '#FAFAFA' } })
          ])
        ])
      ])
    ]);

    const description = this.$slots.description || (this.description ? h('p', { class: 'w-empty__description' }, this.description) : null);

    return h('div', { class: 'w-empty' }, [
      image,
      description,
      this.$slots.default ? h('div', { class: 'w-empty__footer' }, this.$slots.default) : null
    ]);
  }
};

WEmpty.install = function(Vue) {
  Vue.component(WEmpty.name, WEmpty);
};

export default WEmpty;
