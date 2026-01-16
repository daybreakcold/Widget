/**
 * Transfer 穿梭框组件
 */

const WTransfer = {
  name: 'WTransfer',
  props: {
    value: { type: Array, default: () => [] },
    data: { type: Array, default: () => [] },
    filterable: Boolean,
    filterPlaceholder: { type: String, default: '请输入搜索内容' },
    filterMethod: Function,
    titles: { type: Array, default: () => ['列表 1', '列表 2'] },
    buttonTexts: { type: Array, default: () => [] },
    renderContent: Function,
    format: Object,
    props: { type: Object, default: () => ({ key: 'key', label: 'label', disabled: 'disabled' }) },
    leftDefaultChecked: { type: Array, default: () => [] },
    rightDefaultChecked: { type: Array, default: () => [] }
  },
  data() {
    return {
      leftChecked: [...this.leftDefaultChecked],
      rightChecked: [...this.rightDefaultChecked],
      leftFilter: '',
      rightFilter: ''
    };
  },
  computed: {
    sourceData() {
      return this.data.filter(item => !this.value.includes(item[this.props.key]));
    },
    targetData() {
      return this.data.filter(item => this.value.includes(item[this.props.key]));
    },
    filteredSourceData() {
      if (!this.filterable || !this.leftFilter) return this.sourceData;
      return this.sourceData.filter(item => {
        if (this.filterMethod) return this.filterMethod(this.leftFilter, item);
        return item[this.props.label].toLowerCase().includes(this.leftFilter.toLowerCase());
      });
    },
    filteredTargetData() {
      if (!this.filterable || !this.rightFilter) return this.targetData;
      return this.targetData.filter(item => {
        if (this.filterMethod) return this.filterMethod(this.rightFilter, item);
        return item[this.props.label].toLowerCase().includes(this.rightFilter.toLowerCase());
      });
    }
  },
  methods: {
    handleLeftCheck(key) {
      const index = this.leftChecked.indexOf(key);
      if (index > -1) {
        this.leftChecked.splice(index, 1);
      } else {
        this.leftChecked.push(key);
      }
    },
    handleRightCheck(key) {
      const index = this.rightChecked.indexOf(key);
      if (index > -1) {
        this.rightChecked.splice(index, 1);
      } else {
        this.rightChecked.push(key);
      }
    },
    addToRight() {
      const newValue = [...this.value, ...this.leftChecked];
      this.$emit('input', newValue);
      this.$emit('change', newValue, 'right', this.leftChecked);
      this.leftChecked = [];
    },
    addToLeft() {
      const newValue = this.value.filter(key => !this.rightChecked.includes(key));
      this.$emit('input', newValue);
      this.$emit('change', newValue, 'left', this.rightChecked);
      this.rightChecked = [];
    },
    checkAllLeft() {
      this.leftChecked = this.filteredSourceData.filter(item => !item[this.props.disabled]).map(item => item[this.props.key]);
    },
    checkAllRight() {
      this.rightChecked = this.filteredTargetData.filter(item => !item[this.props.disabled]).map(item => item[this.props.key]);
    }
  },
  render(h) {
    const renderPanel = (data, checked, filter, onCheck, onFilter, title, checkAll) => {
      return h('div', { class: 'w-transfer__panel' }, [
        h('div', { class: 'w-transfer__header' }, [
          h('span', { class: 'w-transfer__check-all', on: { click: checkAll } }, '☐'),
          h('span', { class: 'w-transfer__title' }, title),
          h('span', { class: 'w-transfer__count' }, `${checked.length}/${data.length}`)
        ]),
        this.filterable ? h('div', { class: 'w-transfer__filter' }, [
          h('input', {
            class: 'w-transfer__filter-input',
            attrs: { placeholder: this.filterPlaceholder },
            domProps: { value: filter },
            on: { input: onFilter }
          })
        ]) : null,
        h('ul', { class: 'w-transfer__list' },
          data.map(item => {
            const key = item[this.props.key];
            const isChecked = checked.includes(key);
            const isDisabled = item[this.props.disabled];
            return h('li', {
              class: ['w-transfer__item', { 'is-checked': isChecked, 'is-disabled': isDisabled }],
              key,
              on: { click: () => !isDisabled && onCheck(key) }
            }, [
              h('span', { class: 'w-transfer__checkbox' }, isChecked ? '☑' : '☐'),
              h('span', { class: 'w-transfer__label' }, this.$scopedSlots.default
                ? this.$scopedSlots.default({ option: item })
                : item[this.props.label])
            ]);
          })
        )
      ]);
    };

    const leftPanel = renderPanel(
      this.filteredSourceData,
      this.leftChecked,
      this.leftFilter,
      this.handleLeftCheck,
      e => { this.leftFilter = e.target.value; },
      this.titles[0],
      this.checkAllLeft
    );

    const buttons = h('div', { class: 'w-transfer__buttons' }, [
      h('button', {
        class: ['w-transfer__button', { 'is-disabled': !this.leftChecked.length }],
        attrs: { disabled: !this.leftChecked.length },
        on: { click: this.addToRight }
      }, [this.buttonTexts[0] || '', h('span', '→')]),
      h('button', {
        class: ['w-transfer__button', { 'is-disabled': !this.rightChecked.length }],
        attrs: { disabled: !this.rightChecked.length },
        on: { click: this.addToLeft }
      }, [h('span', '←'), this.buttonTexts[1] || ''])
    ]);

    const rightPanel = renderPanel(
      this.filteredTargetData,
      this.rightChecked,
      this.rightFilter,
      this.handleRightCheck,
      e => { this.rightFilter = e.target.value; },
      this.titles[1],
      this.checkAllRight
    );

    return h('div', { class: 'w-transfer' }, [leftPanel, buttons, rightPanel]);
  }
};

WTransfer.install = function(Vue) { Vue.component(WTransfer.name, WTransfer); };
export default WTransfer;
