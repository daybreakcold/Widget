/**
 * Pagination 分页组件
 */

const WPagination = {
  name: 'WPagination',

  props: {
    pageSize: { type: Number, default: 10 },
    total: { type: Number, default: 0 },
    pageCount: Number,
    pagerCount: { type: Number, default: 7 },
    currentPage: { type: Number, default: 1 },
    layout: { type: String, default: 'prev, pager, next, jumper, ->, total' },
    pageSizes: { type: Array, default: () => [10, 20, 30, 40, 50, 100] },
    popperClass: String,
    prevText: String,
    nextText: String,
    background: Boolean,
    disabled: Boolean,
    hideOnSinglePage: Boolean,
    small: Boolean
  },

  data() {
    return {
      internalCurrentPage: this.currentPage,
      internalPageSize: this.pageSize,
      showPrevMore: false,
      showNextMore: false
    };
  },

  computed: {
    internalPageCount() {
      if (this.pageCount) return this.pageCount;
      return Math.max(1, Math.ceil(this.total / this.internalPageSize));
    },

    pagers() {
      const pagerCount = this.pagerCount;
      const halfPagerCount = (pagerCount - 1) / 2;
      const currentPage = this.internalCurrentPage;
      const pageCount = this.internalPageCount;

      let showPrevMore = false;
      let showNextMore = false;

      if (pageCount > pagerCount) {
        if (currentPage > pagerCount - halfPagerCount) {
          showPrevMore = true;
        }
        if (currentPage < pageCount - halfPagerCount) {
          showNextMore = true;
        }
      }

      const array = [];
      if (showPrevMore && !showNextMore) {
        const startPage = pageCount - (pagerCount - 2);
        for (let i = startPage; i < pageCount; i++) {
          array.push(i);
        }
      } else if (!showPrevMore && showNextMore) {
        for (let i = 2; i < pagerCount; i++) {
          array.push(i);
        }
      } else if (showPrevMore && showNextMore) {
        const offset = Math.floor(pagerCount / 2) - 1;
        for (let i = currentPage - offset; i <= currentPage + offset; i++) {
          array.push(i);
        }
      } else {
        for (let i = 2; i < pageCount; i++) {
          array.push(i);
        }
      }

      this.showPrevMore = showPrevMore;
      this.showNextMore = showNextMore;

      return array;
    }
  },

  watch: {
    currentPage(val) { this.internalCurrentPage = val; },
    pageSize(val) { this.internalPageSize = val; },
    internalCurrentPage(val) {
      this.$emit('update:currentPage', val);
      this.$emit('current-change', val);
    },
    internalPageSize(val) {
      this.$emit('update:pageSize', val);
      this.$emit('size-change', val);
    }
  },

  methods: {
    handleCurrentChange(val) {
      this.internalCurrentPage = Math.max(1, Math.min(val, this.internalPageCount));
    },
    prev() {
      if (this.disabled || this.internalCurrentPage <= 1) return;
      this.handleCurrentChange(this.internalCurrentPage - 1);
      this.$emit('prev-click', this.internalCurrentPage);
    },
    next() {
      if (this.disabled || this.internalCurrentPage >= this.internalPageCount) return;
      this.handleCurrentChange(this.internalCurrentPage + 1);
      this.$emit('next-click', this.internalCurrentPage);
    },
    onPagerClick(pager) {
      this.handleCurrentChange(pager);
    },
    handleSizeChange(e) {
      this.internalPageSize = Number(e.target.value);
      this.handleCurrentChange(1);
    },
    handleJumperChange(e) {
      const value = parseInt(e.target.value, 10);
      if (!isNaN(value)) {
        this.handleCurrentChange(value);
      }
      e.target.value = '';
    }
  },

  render(h) {
    if (this.hideOnSinglePage && this.internalPageCount <= 1) return null;

    const prev = h('button', {
      class: ['w-pagination__btn', 'w-pagination__prev', { 'is-disabled': this.internalCurrentPage <= 1 }],
      on: { click: this.prev }
    }, this.prevText || '‹');

    const next = h('button', {
      class: ['w-pagination__btn', 'w-pagination__next', { 'is-disabled': this.internalCurrentPage >= this.internalPageCount }],
      on: { click: this.next }
    }, this.nextText || '›');

    const pagerItems = [
      h('li', { class: ['w-pagination__number', { 'is-active': this.internalCurrentPage === 1 }], on: { click: () => this.onPagerClick(1) } }, '1')
    ];

    if (this.showPrevMore) {
      pagerItems.push(h('li', { class: 'w-pagination__more', on: { click: () => this.handleCurrentChange(this.internalCurrentPage - 5) } }, '...'));
    }

    this.pagers.forEach(pager => {
      pagerItems.push(h('li', {
        class: ['w-pagination__number', { 'is-active': this.internalCurrentPage === pager }],
        on: { click: () => this.onPagerClick(pager) }
      }, pager));
    });

    if (this.showNextMore) {
      pagerItems.push(h('li', { class: 'w-pagination__more', on: { click: () => this.handleCurrentChange(this.internalCurrentPage + 5) } }, '...'));
    }

    if (this.internalPageCount > 1) {
      pagerItems.push(h('li', {
        class: ['w-pagination__number', { 'is-active': this.internalCurrentPage === this.internalPageCount }],
        on: { click: () => this.onPagerClick(this.internalPageCount) }
      }, this.internalPageCount));
    }

    const pager = h('ul', { class: 'w-pagination__pager' }, pagerItems);

    const total = h('span', { class: 'w-pagination__total' }, `共 ${this.total} 条`);

    const sizes = h('select', { class: 'w-pagination__sizes', on: { change: this.handleSizeChange } },
      this.pageSizes.map(size => h('option', { attrs: { value: size }, domProps: { selected: size === this.internalPageSize } }, `${size}条/页`))
    );

    const jumper = h('span', { class: 'w-pagination__jump' }, [
      '前往',
      h('input', { class: 'w-pagination__editor', attrs: { type: 'number', min: 1, max: this.internalPageCount }, on: { change: this.handleJumperChange } }),
      '页'
    ]);

    return h('div', { class: ['w-pagination', { 'is-background': this.background, 'w-pagination--small': this.small, 'is-disabled': this.disabled }] },
      [prev, pager, next, sizes, jumper, total]
    );
  }
};

WPagination.install = function(Vue) { Vue.component(WPagination.name, WPagination); };
export default WPagination;
