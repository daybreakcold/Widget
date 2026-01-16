/**
 * Timeline 时间轴组件
 */

const WTimeline = {
  name: 'WTimeline',

  props: {
    reverse: Boolean,
    mode: {
      type: String,
      default: 'left',
      validator: v => ['left', 'right', 'alternate'].includes(v)
    }
  },

  render(h) {
    let items = this.$slots.default || [];
    if (this.reverse) {
      items = items.slice().reverse();
    }

    return h('ul', {
      class: ['w-timeline', `w-timeline--${this.mode}`]
    }, items);
  }
};

const WTimelineItem = {
  name: 'WTimelineItem',

  props: {
    timestamp: String,
    hideTimestamp: Boolean,
    placement: {
      type: String,
      default: 'bottom',
      validator: v => ['top', 'bottom'].includes(v)
    },
    type: {
      type: String,
      default: 'default',
      validator: v => ['default', 'primary', 'success', 'warning', 'danger', 'info'].includes(v)
    },
    color: String,
    size: {
      type: String,
      default: 'normal',
      validator: v => ['normal', 'large'].includes(v)
    },
    icon: String,
    hollow: Boolean
  },

  computed: {
    dotStyle() {
      if (this.color) {
        return {
          backgroundColor: this.hollow ? 'transparent' : this.color,
          borderColor: this.color
        };
      }
      return {};
    }
  },

  render(h) {
    const dot = this.$slots.dot || h('div', {
      class: [
        'w-timeline-item__dot',
        `w-timeline-item__dot--${this.type}`,
        `w-timeline-item__dot--${this.size}`,
        { 'is-hollow': this.hollow }
      ],
      style: this.dotStyle
    }, this.icon ? [h('i', { class: this.icon })] : null);

    const timestamp = !this.hideTimestamp && this.timestamp ? h('div', {
      class: 'w-timeline-item__timestamp'
    }, this.timestamp) : null;

    const content = h('div', { class: 'w-timeline-item__content' }, [
      this.placement === 'top' ? timestamp : null,
      h('div', { class: 'w-timeline-item__body' }, this.$slots.default),
      this.placement === 'bottom' ? timestamp : null
    ]);

    return h('li', { class: 'w-timeline-item' }, [
      h('div', { class: 'w-timeline-item__tail' }),
      h('div', { class: 'w-timeline-item__node' }, [dot]),
      h('div', { class: 'w-timeline-item__wrapper' }, [content])
    ]);
  }
};

WTimeline.install = function(Vue) {
  Vue.component(WTimeline.name, WTimeline);
  Vue.component(WTimelineItem.name, WTimelineItem);
};

export { WTimeline, WTimelineItem };
export default WTimeline;
