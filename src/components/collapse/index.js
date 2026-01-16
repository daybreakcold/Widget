/**
 * Collapse 折叠面板组件
 */

const WCollapse = {
  name: 'WCollapse',

  props: {
    value: [Array, String, Number],
    accordion: Boolean,
    bordered: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      activeNames: this.initActiveNames()
    };
  },

  watch: {
    value(val) {
      this.activeNames = this.initActiveNames();
    }
  },

  methods: {
    initActiveNames() {
      if (Array.isArray(this.value)) return this.value;
      return this.value !== undefined ? [this.value] : [];
    },

    handleItemClick(name) {
      if (this.accordion) {
        this.activeNames = this.activeNames[0] === name ? [] : [name];
      } else {
        const index = this.activeNames.indexOf(name);
        if (index > -1) {
          this.activeNames.splice(index, 1);
        } else {
          this.activeNames.push(name);
        }
      }

      const value = this.accordion ? this.activeNames[0] : this.activeNames;
      this.$emit('input', value);
      this.$emit('change', value);
    },

    isActive(name) {
      return this.activeNames.includes(name);
    }
  },

  render(h) {
    return h('div', {
      class: ['w-collapse', { 'is-bordered': this.bordered }]
    }, this.$slots.default);
  }
};

const WCollapseItem = {
  name: 'WCollapseItem',

  props: {
    name: {
      type: [String, Number],
      required: true
    },
    title: String,
    disabled: Boolean
  },

  computed: {
    collapse() {
      let parent = this.$parent;
      while (parent) {
        if (parent.$options.name === 'WCollapse') {
          return parent;
        }
        parent = parent.$parent;
      }
      return null;
    },

    isActive() {
      return this.collapse ? this.collapse.isActive(this.name) : false;
    }
  },

  methods: {
    handleClick() {
      if (this.disabled) return;
      this.collapse && this.collapse.handleItemClick(this.name);
    }
  },

  render(h) {
    return h('div', {
      class: ['w-collapse-item', { 'is-active': this.isActive, 'is-disabled': this.disabled }]
    }, [
      h('div', {
        class: 'w-collapse-item__header',
        on: { click: this.handleClick }
      }, [
        this.$slots.title || this.title,
        h('span', { class: 'w-collapse-item__arrow' }, this.isActive ? '▲' : '▼')
      ]),
      h('transition', { props: { name: 'w-collapse' } }, [
        h('div', {
          class: 'w-collapse-item__content',
          directives: [{ name: 'show', value: this.isActive }]
        }, [
          h('div', { class: 'w-collapse-item__body' }, this.$slots.default)
        ])
      ])
    ]);
  }
};

WCollapse.install = function(Vue) {
  Vue.component(WCollapse.name, WCollapse);
  Vue.component(WCollapseItem.name, WCollapseItem);
};

export { WCollapse, WCollapseItem };
export default WCollapse;
