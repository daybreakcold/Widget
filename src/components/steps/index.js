/**
 * Steps 步骤条组件
 */

const WSteps = {
  name: 'WSteps',
  props: {
    active: { type: Number, default: 0 },
    direction: { type: String, default: 'horizontal', validator: v => ['horizontal', 'vertical'].includes(v) },
    processStatus: { type: String, default: 'process' },
    finishStatus: { type: String, default: 'finish' },
    alignCenter: Boolean,
    simple: Boolean,
    space: [Number, String]
  },
  computed: {
    classes() {
      return ['w-steps', `w-steps--${this.direction}`, { 'w-steps--simple': this.simple, 'is-center': this.alignCenter }];
    }
  },
  render(h) {
    return h('div', { class: this.classes }, this.$slots.default);
  }
};

const WStep = {
  name: 'WStep',
  props: {
    title: String,
    description: String,
    icon: String,
    status: String
  },
  data() { return { index: -1 }; },
  computed: {
    steps() {
      let parent = this.$parent;
      while (parent && parent.$options.name !== 'WSteps') parent = parent.$parent;
      return parent;
    },
    currentStatus() {
      if (this.status) return this.status;
      if (!this.steps) return 'wait';
      if (this.index < this.steps.active) return this.steps.finishStatus;
      if (this.index === this.steps.active) return this.steps.processStatus;
      return 'wait';
    },
    isLast() {
      const parent = this.steps;
      return parent && parent.$children.filter(c => c.$options.name === 'WStep').indexOf(this) === parent.$children.filter(c => c.$options.name === 'WStep').length - 1;
    },
    stepStyle() {
      const style = {};
      const parent = this.steps;
      if (parent && parent.space) {
        style.flexBasis = typeof parent.space === 'number' ? `${parent.space}px` : parent.space;
      }
      return style;
    }
  },
  mounted() {
    const parent = this.steps;
    if (parent) {
      this.index = parent.$children.filter(c => c.$options.name === 'WStep').indexOf(this);
    }
  },
  render(h) {
    const icon = this.icon
      ? h('i', { class: this.icon })
      : h('span', { class: 'w-step__icon-inner' }, this.index + 1);

    return h('div', { class: ['w-step', `is-${this.currentStatus}`, { 'is-simple': this.steps && this.steps.simple }], style: this.stepStyle }, [
      h('div', { class: 'w-step__head' }, [
        !this.isLast ? h('div', { class: 'w-step__line' }) : null,
        h('div', { class: ['w-step__icon', this.icon ? 'is-icon' : 'is-text'] }, [icon])
      ]),
      h('div', { class: 'w-step__main' }, [
        h('div', { class: 'w-step__title' }, this.$slots.title || this.title),
        this.description || this.$slots.description
          ? h('div', { class: 'w-step__description' }, this.$slots.description || this.description)
          : null
      ])
    ]);
  }
};

WSteps.install = function(Vue) {
  Vue.component(WSteps.name, WSteps);
  Vue.component(WStep.name, WStep);
};

export { WSteps, WStep };
export default WSteps;
