/**
 * Table 表格组件
 */

const WTable = {
  name: 'WTable',

  props: {
    data: {
      type: Array,
      default: () => []
    },
    columns: {
      type: Array,
      default: () => []
    },
    border: Boolean,
    stripe: Boolean,
    loading: Boolean,
    height: [String, Number],
    maxHeight: [String, Number],
    showHeader: {
      type: Boolean,
      default: true
    },
    highlightCurrentRow: Boolean,
    rowKey: [String, Function],
    emptyText: {
      type: String,
      default: '暂无数据'
    },
    defaultSort: Object,
    size: String
  },

  data() {
    return {
      currentRow: null,
      sortColumn: null,
      sortOrder: null,
      internalData: []
    };
  },

  computed: {
    classes() {
      return [
        'w-table',
        {
          'w-table--border': this.border,
          'w-table--stripe': this.stripe,
          [`w-table--${this.size}`]: this.size
        }
      ];
    },

    tableStyle() {
      const style = {};
      if (this.height) {
        style.height = typeof this.height === 'number' ? `${this.height}px` : this.height;
      }
      if (this.maxHeight) {
        style.maxHeight = typeof this.maxHeight === 'number' ? `${this.maxHeight}px` : this.maxHeight;
      }
      return style;
    },

    sortedData() {
      if (!this.sortColumn || !this.sortOrder) {
        return this.data;
      }

      const data = [...this.data];
      const { prop, sortMethod } = this.sortColumn;

      return data.sort((a, b) => {
        if (sortMethod) {
          return sortMethod(a, b, this.sortOrder);
        }

        const va = a[prop];
        const vb = b[prop];

        if (this.sortOrder === 'ascending') {
          return va > vb ? 1 : va < vb ? -1 : 0;
        } else {
          return va < vb ? 1 : va > vb ? -1 : 0;
        }
      });
    }
  },

  watch: {
    data: {
      immediate: true,
      handler(val) {
        this.internalData = val;
      }
    }
  },

  mounted() {
    if (this.defaultSort) {
      const column = this.columns.find(c => c.prop === this.defaultSort.prop);
      if (column) {
        this.sortColumn = column;
        this.sortOrder = this.defaultSort.order || 'ascending';
      }
    }
  },

  methods: {
    handleRowClick(row, index) {
      if (this.highlightCurrentRow) {
        this.currentRow = row;
      }
      this.$emit('row-click', row, index);
    },

    handleSort(column) {
      if (!column.sortable) return;

      if (this.sortColumn === column) {
        if (this.sortOrder === 'ascending') {
          this.sortOrder = 'descending';
        } else if (this.sortOrder === 'descending') {
          this.sortOrder = null;
          this.sortColumn = null;
        }
      } else {
        this.sortColumn = column;
        this.sortOrder = 'ascending';
      }

      this.$emit('sort-change', {
        column,
        prop: column.prop,
        order: this.sortOrder
      });
    },

    getRowKey(row, index) {
      if (typeof this.rowKey === 'function') {
        return this.rowKey(row);
      }
      if (this.rowKey) {
        return row[this.rowKey];
      }
      return index;
    },

    getCellValue(row, column) {
      if (column.formatter) {
        return column.formatter(row, column, row[column.prop]);
      }
      return row[column.prop];
    }
  },

  render(h) {
    // 表头
    const thead = this.showHeader ? h('thead', { class: 'w-table__header' }, [
      h('tr', this.columns.map(column =>
        h('th', {
          key: column.prop || column.label,
          class: [
            'w-table__cell',
            {
              'is-sortable': column.sortable,
              'is-sorted': this.sortColumn === column
            }
          ],
          style: {
            width: column.width ? `${column.width}px` : undefined,
            minWidth: column.minWidth ? `${column.minWidth}px` : undefined,
            textAlign: column.align
          },
          on: column.sortable ? { click: () => this.handleSort(column) } : {}
        }, [
          h('span', column.label),
          column.sortable ? h('span', { class: 'w-table__sort' }, [
            h('i', {
              class: ['w-table__sort-icon', 'w-table__sort-asc', {
                'is-active': this.sortColumn === column && this.sortOrder === 'ascending'
              }]
            }, '▲'),
            h('i', {
              class: ['w-table__sort-icon', 'w-table__sort-desc', {
                'is-active': this.sortColumn === column && this.sortOrder === 'descending'
              }]
            }, '▼')
          ]) : null
        ])
      ))
    ]) : null;

    // 表体
    const tbody = h('tbody', { class: 'w-table__body' },
      this.sortedData.length ? this.sortedData.map((row, rowIndex) =>
        h('tr', {
          key: this.getRowKey(row, rowIndex),
          class: [
            'w-table__row',
            {
              'is-current': this.highlightCurrentRow && this.currentRow === row
            }
          ],
          on: { click: () => this.handleRowClick(row, rowIndex) }
        }, this.columns.map((column, colIndex) =>
          h('td', {
            key: column.prop || colIndex,
            class: 'w-table__cell',
            style: { textAlign: column.align }
          }, [
            column.slot && this.$scopedSlots[column.slot]
              ? this.$scopedSlots[column.slot]({ row, column, $index: rowIndex })
              : this.getCellValue(row, column)
          ])
        ))
      ) : [
        h('tr', [
          h('td', {
            class: 'w-table__empty',
            attrs: { colspan: this.columns.length }
          }, [
            this.$slots.empty || this.emptyText
          ])
        ])
      ]
    );

    // Loading 遮罩
    const loadingMask = this.loading ? h('div', { class: 'w-table__loading' }, [
      h('div', { class: 'w-table__loading-spinner' })
    ]) : null;

    return h('div', { class: this.classes }, [
      h('div', {
        class: 'w-table__wrapper',
        style: this.tableStyle
      }, [
        h('table', { class: 'w-table__inner' }, [thead, tbody])
      ]),
      loadingMask
    ]);
  }
};

WTable.install = function(Vue) {
  Vue.component(WTable.name, WTable);
};

export default WTable;
