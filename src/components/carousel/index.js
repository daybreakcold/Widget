/**
 * Carousel 轮播图组件
 */

const WCarousel = {
  name: 'WCarousel',

  props: {
    initialIndex: {
      type: Number,
      default: 0
    },
    height: String,
    trigger: {
      type: String,
      default: 'hover'
    },
    autoplay: {
      type: Boolean,
      default: true
    },
    interval: {
      type: Number,
      default: 3000
    },
    indicatorPosition: String,
    indicator: {
      type: Boolean,
      default: true
    },
    arrow: {
      type: String,
      default: 'hover'
    },
    type: String,
    loop: {
      type: Boolean,
      default: true
    },
    direction: {
      type: String,
      default: 'horizontal',
      validator: v => ['horizontal', 'vertical'].includes(v)
    },
    pauseOnHover: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      items: [],
      activeIndex: this.initialIndex,
      timer: null,
      hover: false
    };
  },

  computed: {
    classes() {
      return [
        'w-carousel',
        `w-carousel--${this.direction}`,
        { 'w-carousel--card': this.type === 'card' }
      ];
    },

    arrowDisplay() {
      return this.arrow !== 'never' && this.direction !== 'vertical';
    },

    hasLabel() {
      return this.items.some(item => item.label);
    }
  },

  watch: {
    activeIndex(val, oldVal) {
      this.resetItemPosition(oldVal);
      this.$emit('change', val, oldVal);
    },

    autoplay(val) {
      val ? this.startTimer() : this.pauseTimer();
    },

    loop() {
      this.setActiveItem(this.activeIndex);
    }
  },

  mounted() {
    this.$nextTick(() => {
      this.updateItems();
      if (this.autoplay) {
        this.startTimer();
      }
    });
  },

  beforeDestroy() {
    this.pauseTimer();
  },

  methods: {
    updateItems() {
      this.items = this.$children.filter(child => child.$options.name === 'WCarouselItem');
    },

    resetItemPosition(oldIndex) {
      this.items.forEach((item, index) => {
        item.translateItem(index, this.activeIndex, oldIndex);
      });
    },

    playSlides() {
      if (this.activeIndex < this.items.length - 1) {
        this.activeIndex++;
      } else if (this.loop) {
        this.activeIndex = 0;
      }
    },

    pauseTimer() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },

    startTimer() {
      if (this.interval <= 0 || !this.autoplay) return;
      this.timer = setInterval(this.playSlides, this.interval);
    },

    setActiveItem(index) {
      if (typeof index === 'string') {
        const filteredItems = this.items.filter(item => item.name === index);
        if (filteredItems.length > 0) {
          index = this.items.indexOf(filteredItems[0]);
        }
      }

      index = Number(index);
      if (isNaN(index) || index !== Math.floor(index)) {
        return;
      }

      const length = this.items.length;
      const oldIndex = this.activeIndex;

      if (index < 0) {
        this.activeIndex = this.loop ? length - 1 : 0;
      } else if (index >= length) {
        this.activeIndex = this.loop ? 0 : length - 1;
      } else {
        this.activeIndex = index;
      }

      if (oldIndex === this.activeIndex) {
        this.resetItemPosition(oldIndex);
      }
    },

    prev() {
      this.setActiveItem(this.activeIndex - 1);
    },

    next() {
      this.setActiveItem(this.activeIndex + 1);
    },

    handleIndicatorClick(index) {
      this.activeIndex = index;
    },

    handleIndicatorHover(index) {
      if (this.trigger === 'hover' && index !== this.activeIndex) {
        this.activeIndex = index;
      }
    },

    handleMouseEnter() {
      this.hover = true;
      if (this.pauseOnHover) {
        this.pauseTimer();
      }
    },

    handleMouseLeave() {
      this.hover = false;
      this.startTimer();
    }
  },

  render(h) {
    const items = h('div', { class: 'w-carousel__container', style: { height: this.height } }, this.$slots.default);

    const arrow = this.arrowDisplay ? [
      h('transition', { props: { name: 'carousel-arrow-left' } }, [
        h('button', {
          class: 'w-carousel__arrow w-carousel__arrow--left',
          directives: [{ name: 'show', value: (this.arrow === 'always' || this.hover) && (this.loop || this.activeIndex > 0) }],
          on: { click: e => { e.stopPropagation(); this.prev(); } }
        }, '‹')
      ]),
      h('transition', { props: { name: 'carousel-arrow-right' } }, [
        h('button', {
          class: 'w-carousel__arrow w-carousel__arrow--right',
          directives: [{ name: 'show', value: (this.arrow === 'always' || this.hover) && (this.loop || this.activeIndex < this.items.length - 1) }],
          on: { click: e => { e.stopPropagation(); this.next(); } }
        }, '›')
      ])
    ] : null;

    const indicators = this.indicator && this.indicatorPosition !== 'none' ? h('ul', {
      class: ['w-carousel__indicators', `w-carousel__indicators--${this.direction}`, { 'w-carousel__indicators--outside': this.indicatorPosition === 'outside' || this.type === 'card' }]
    }, this.items.map((item, index) =>
      h('li', {
        key: index,
        class: ['w-carousel__indicator', { 'is-active': index === this.activeIndex }],
        on: {
          mouseenter: () => this.handleIndicatorHover(index),
          click: () => this.handleIndicatorClick(index)
        }
      }, [
        h('button', { class: 'w-carousel__button' }, this.hasLabel ? item.label : null)
      ])
    )) : null;

    return h('div', {
      class: this.classes,
      on: {
        mouseenter: this.handleMouseEnter,
        mouseleave: this.handleMouseLeave
      }
    }, [items, arrow, indicators]);
  }
};

const WCarouselItem = {
  name: 'WCarouselItem',

  props: {
    name: String,
    label: [String, Number]
  },

  data() {
    return {
      translate: 0,
      scale: 1,
      active: false,
      ready: false,
      inStage: false,
      animating: false
    };
  },

  computed: {
    parentDirection() {
      return this.$parent.direction;
    },

    itemStyle() {
      const style = {
        transform: this.parentDirection === 'vertical'
          ? `translateY(${this.translate}px) scale(${this.scale})`
          : `translateX(${this.translate}px) scale(${this.scale})`
      };
      return style;
    }
  },

  created() {
    this.$parent && this.$parent.updateItems();
  },

  destroyed() {
    this.$parent && this.$parent.updateItems();
  },

  methods: {
    translateItem(index, activeIndex, oldIndex) {
      const parentType = this.$parent.type;
      const length = this.$parent.items.length;

      if (parentType !== 'card' && oldIndex !== undefined) {
        this.animating = index === activeIndex || index === oldIndex;
      }

      if (index !== activeIndex && length > 2 && this.$parent.loop) {
        index = this.processIndex(index, activeIndex, length);
      }

      if (parentType === 'card') {
        this.inStage = Math.round(Math.abs(index - activeIndex)) <= 1;
        this.active = index === activeIndex;
        this.translate = this.calcCardTranslate(index, activeIndex);
        this.scale = this.active ? 1 : 0.83;
      } else {
        this.active = index === activeIndex;
        this.translate = this.calcTranslate(index, activeIndex);
      }

      this.ready = true;
    },

    processIndex(index, activeIndex, length) {
      if (activeIndex === 0 && index === length - 1) {
        return -1;
      } else if (activeIndex === length - 1 && index === 0) {
        return length;
      } else if (index < activeIndex - 1 && activeIndex - index >= length / 2) {
        return length + 1;
      } else if (index > activeIndex + 1 && index - activeIndex >= length / 2) {
        return -2;
      }
      return index;
    },

    calcTranslate(index, activeIndex) {
      const distance = this.$parent.$el[this.parentDirection === 'vertical' ? 'offsetHeight' : 'offsetWidth'];
      return distance * (index - activeIndex);
    },

    calcCardTranslate(index, activeIndex) {
      const parentWidth = this.$parent.$el.offsetWidth;
      if (this.inStage) {
        return parentWidth * ((2 - 0.83) * (index - activeIndex) + 1) / 4;
      } else if (index < activeIndex) {
        return -(1 + 0.83) * parentWidth / 4;
      } else {
        return (3 + 0.83) * parentWidth / 4;
      }
    }
  },

  render(h) {
    return h('div', {
      class: ['w-carousel__item', { 'is-active': this.active, 'is-animating': this.animating, 'is-in-stage': this.inStage }],
      directives: [{ name: 'show', value: this.ready }],
      style: this.itemStyle
    }, this.$slots.default);
  }
};

WCarousel.install = function(Vue) {
  Vue.component(WCarousel.name, WCarousel);
  Vue.component(WCarouselItem.name, WCarouselItem);
};

export { WCarousel, WCarouselItem };
export default WCarousel;
