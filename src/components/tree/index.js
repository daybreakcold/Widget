/**
 * Tree 树形控件
 */

const WTreeNode = {
  name: 'WTreeNode',
  inject: ['wTree'],
  props: {
    node: { type: Object, required: true },
    level: { type: Number, default: 0 }
  },
  data() {
    return { expanded: this.node.expanded || false };
  },
  computed: {
    hasChildren() { return this.node.children && this.node.children.length > 0; },
    isChecked() { return this.wTree && this.wTree.checkedKeys.includes(this.node.key || this.node.id); },
    nodeClass() {
      return ['w-tree-node', { 'is-expanded': this.expanded, 'is-checked': this.isChecked, 'is-leaf': !this.hasChildren }];
    },
    paddingLeft() { return this.level * 18 + 'px'; }
  },
  methods: {
    toggle() {
      if (this.hasChildren) {
        this.expanded = !this.expanded;
        this.$emit('toggle', this.node, this.expanded);
      }
    },
    handleClick() {
      this.wTree && this.wTree.handleNodeClick(this.node);
    },
    handleCheck() {
      this.wTree && this.wTree.handleNodeCheck(this.node);
    }
  },
  render(h) {
    const expandIcon = this.hasChildren ? h('span', {
      class: ['w-tree-node__expand-icon', this.expanded ? 'is-expanded' : ''],
      on: { click: e => { e.stopPropagation(); this.toggle(); } }
    }, [h('i', { class: 'w-icon-caret-right' })]) : h('span', { class: 'w-tree-node__expand-icon is-leaf' });

    const checkbox = this.wTree && this.wTree.showCheckbox ? h('span', {
      class: ['w-tree-node__checkbox', { 'is-checked': this.isChecked }],
      on: { click: e => { e.stopPropagation(); this.handleCheck(); } }
    }) : null;

    const label = h('span', { class: 'w-tree-node__label' }, this.node.label || this.node.title || this.node.name);

    const content = h('div', {
      class: 'w-tree-node__content',
      style: { paddingLeft: this.paddingLeft },
      on: { click: this.handleClick }
    }, [expandIcon, checkbox, label]);

    const children = this.expanded && this.hasChildren ? h('div', { class: 'w-tree-node__children' },
      this.node.children.map(child => h(WTreeNode, { props: { node: child, level: this.level + 1 }, key: child.key || child.id }))
    ) : null;

    return h('div', { class: this.nodeClass }, [content, children]);
  }
};

const WTree = {
  name: 'WTree',
  provide() { return { wTree: this }; },
  props: {
    data: { type: Array, default: () => [] },
    showCheckbox: Boolean,
    defaultExpandAll: Boolean,
    defaultCheckedKeys: { type: Array, default: () => [] },
    nodeKey: { type: String, default: 'id' },
    props: { type: Object, default: () => ({ label: 'label', children: 'children' }) },
    emptyText: { type: String, default: '暂无数据' },
    highlightCurrent: Boolean,
    accordion: Boolean,
    filterNodeMethod: Function
  },
  data() {
    return { checkedKeys: [...this.defaultCheckedKeys], currentNodeKey: null };
  },
  computed: {
    isEmpty() { return !this.data || this.data.length === 0; }
  },
  methods: {
    handleNodeClick(node) {
      this.currentNodeKey = node[this.nodeKey] || node.key || node.id;
      this.$emit('node-click', node);
      this.$emit('current-change', node);
    },
    handleNodeCheck(node) {
      const key = node[this.nodeKey] || node.key || node.id;
      const index = this.checkedKeys.indexOf(key);
      if (index > -1) {
        this.checkedKeys.splice(index, 1);
      } else {
        this.checkedKeys.push(key);
      }
      this.$emit('check', node, { checkedKeys: this.checkedKeys });
      this.$emit('check-change', node, index === -1);
    },
    getCheckedKeys() { return this.checkedKeys; },
    setCheckedKeys(keys) { this.checkedKeys = keys; },
    getCheckedNodes() {
      const nodes = [];
      const traverse = (data) => {
        data.forEach(node => {
          const key = node[this.nodeKey] || node.key || node.id;
          if (this.checkedKeys.includes(key)) nodes.push(node);
          if (node.children) traverse(node.children);
        });
      };
      traverse(this.data);
      return nodes;
    }
  },
  render(h) {
    if (this.isEmpty) {
      return h('div', { class: 'w-tree w-tree--empty' }, [h('span', { class: 'w-tree__empty-text' }, this.emptyText)]);
    }
    return h('div', { class: 'w-tree' },
      this.data.map(node => h(WTreeNode, { props: { node, level: 0 }, key: node[this.nodeKey] || node.key || node.id }))
    );
  }
};

WTree.install = function(Vue) {
  Vue.component(WTree.name, WTree);
  Vue.component(WTreeNode.name, WTreeNode);
};

export { WTree, WTreeNode };
export default WTree;
