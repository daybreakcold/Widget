/**
 * Picker 选择器组件
 */

const WPicker = {
  name: 'WPicker',
  props: {
    value: [String, Number, Array],
    columns: { type: Array, default: () => [] },
    title: String,
    confirmButtonText: { type: String, default: '确认' },
    cancelButtonText: { type: String, default: '取消' },
    showToolbar: { type: Boolean, default: true },
    loading: Boolean,
    readonly: Boolean,
    itemHeight: { type: Number, default: 44 },
    visibleItemCount: { type: Number, default: 6 }
  },
  data() {
    return { currentValues: this.getInitialValues() };
  },
  computed: {
    isMultiColumn() {
      return this.columns.length > 0 && Array.isArray(this.columns[0]);
    },
    normalizedColumns() {
      if (this.isMultiColumn) return this.columns;
      return [this.columns];
    },
    wrapperHeight() {
      return this.itemHeight * this.visibleItemCount;
    }
  },
  watch: {
    columns() { this.currentValues = this.getInitialValues(); }
  },
  methods: {
    getInitialValues() {
      if (Array.isArray(this.value)) return [...this.value];
      return this.normalizedColumns.map((col, index) => {
        const items = Array.isArray(col) ? col : col.values || [];
        const defaultIndex = col.defaultIndex || 0;
        return items[defaultIndex];
      });
    },
    onConfirm() {
      this.$emit('confirm', this.isMultiColumn ? this.currentValues : this.currentValues[0]);
    },
    onCancel() {
      this.$emit('cancel');
    },
    onChange(columnIndex, value) {
      this.$set(this.currentValues, columnIndex, value);
      this.$emit('change', { columnIndex, value, values: this.currentValues });
    },
    getColumnValue(index) {
      return this.currentValues[index];
    },
    setColumnValue(index, value) {
      this.$set(this.currentValues, index, value);
    }
  },
  render(h) {
    const toolbar = this.showToolbar ? h('div', { class: 'w-picker__toolbar' }, [
      h('button', { class: 'w-picker__cancel', on: { click: this.onCancel } }, this.cancelButtonText),
      this.title ? h('div', { class: 'w-picker__title' }, this.title) : null,
      h('button', { class: 'w-picker__confirm', on: { click: this.onConfirm } }, this.confirmButtonText)
    ]) : null;

    const columns = h('div', { class: 'w-picker__columns', style: { height: this.wrapperHeight + 'px' } },
      this.normalizedColumns.map((column, colIndex) => {
        const items = Array.isArray(column) ? column : column.values || [];
        const currentValue = this.currentValues[colIndex];

        return h('div', { class: 'w-picker__column', key: colIndex }, [
          h('ul', { class: 'w-picker__column-wrapper' },
            items.map((item, itemIndex) => {
              const text = typeof item === 'object' ? item.text : item;
              const value = typeof item === 'object' ? item.value : item;
              const disabled = typeof item === 'object' ? item.disabled : false;

              return h('li', {
                class: ['w-picker__item', { 'is-selected': value === currentValue, 'is-disabled': disabled }],
                style: { height: this.itemHeight + 'px', lineHeight: this.itemHeight + 'px' },
                key: itemIndex,
                on: { click: () => !disabled && !this.readonly && this.onChange(colIndex, value) }
              }, text);
            })
          )
        ]);
      })
    );

    const mask = h('div', { class: 'w-picker__mask' });
    const frame = h('div', { class: 'w-picker__frame', style: { height: this.itemHeight + 'px' } });
    const loading = this.loading ? h('div', { class: 'w-picker__loading' }, [h('span', { class: 'w-picker__loading-icon' })]) : null;

    return h('div', { class: 'w-picker' }, [toolbar, h('div', { class: 'w-picker__body' }, [columns, mask, frame, loading])]);
  }
};

WPicker.install = function(Vue) { Vue.component(WPicker.name, WPicker); };
export default WPicker;
