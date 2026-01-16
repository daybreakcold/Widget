/**
 * Vue Widget UI - 统一入口
 * A comprehensive Vue.js UI component library
 * Version: 2.0.0
 */

// ============================================
// 工具和指令
// ============================================
import * as utils from './utils';
import directives, { installDirectives } from './directives';
import animations from './animations';
import locale, { t, setLocale, useLocale } from './locale';

// ============================================
// UI 基础组件
// ============================================
import WButton from './components/button';
import WInput from './components/input';
import WTextarea from './components/textarea';
import WCheckbox, { WCheckboxGroup } from './components/checkbox';
import WRadio, { WRadioGroup, WRadioButton } from './components/radio';
import WSwitch from './components/switch';
import WSlider from './components/slider';
import WRate from './components/rate';
import WUpload from './components/upload';
import WColorPicker from './components/color-picker';

// ============================================
// 数据展示组件
// ============================================
import WTable from './components/table';
import WCard from './components/card';
import WTag from './components/tag';
import WBadge from './components/badge';
import WAvatar, { WAvatarGroup } from './components/avatar';
import WCollapse, { WCollapseItem } from './components/collapse';
import WTimeline, { WTimelineItem } from './components/timeline';
import WProgress from './components/progress';
import WCarousel, { WCarouselItem } from './components/carousel';
import WEmpty from './components/empty';
import WTree, { WTreeNode } from './components/tree';
import WList, { WListItem } from './components/list';
import WSkeleton, { WSkeletonItem } from './components/skeleton';
import WImage from './components/image';
import WCalendar from './components/calendar';
import WCountdown from './components/countdown';
import WQRCode from './components/qrcode';
import WWaterfall from './components/waterfall';

// ============================================
// 反馈组件
// ============================================
import Toast from './components/toast';
import Message from './components/message';
import WDialog from './components/dialog';
import WDrawer from './components/drawer';
import WTooltip from './components/tooltip';
import Notification, { WNotification } from './components/notification';
import WAlert from './components/alert';
import MessageBox, { WMessageBox } from './components/confirm';
import WLoading from './components/loading';
import WSpinner from './components/spinner';
import WResult from './components/result';

// ============================================
// 导航组件
// ============================================
import WPagination from './components/pagination';
import WMenu, { WMenuItem, WSubMenu, WMenuItemGroup } from './components/menu';
import WBreadcrumb, { WBreadcrumbItem } from './components/breadcrumb';
import WSteps, { WStep } from './components/steps';
import WTabs, { WTabPane } from './components/tabs';
import WNavbar from './components/navbar';
import WSidebar, { WSidebarItem } from './components/sidebar';
import WDropdown, { WDropdownMenu, WDropdownItem } from './components/dropdown';
import WBacktop from './components/backtop';
import WAnchor, { WAnchorLink } from './components/anchor';
import WAffix from './components/affix';

// ============================================
// 表单组件
// ============================================
import WForm, { WFormItem } from './components/form';
import WSelect, { WOption } from './components/select';
import WDatePicker from './components/date-picker';
import WAutocomplete from './components/autocomplete';
import WCascader from './components/cascader';
import WTimePicker from './components/time-picker';
import WTransfer from './components/transfer';
import WNumberInput from './components/number-input';
import WMentions from './components/mentions';
import WEditor from './components/editor';

// ============================================
// 弹层组件
// ============================================
import WPopover from './components/popover';
import WPopconfirm from './components/popconfirm';
import WImagePreview from './components/image-preview';

// ============================================
// 布局组件
// ============================================
import WRow, { WCol } from './components/row';
import WSpace from './components/space';
import WDivider from './components/divider';
import WGrid, { WGridItem } from './components/grid';
import WSplitter, { WSplitterPanel } from './components/splitter';
import WScrollContainer from './components/scroll-container';

// ============================================
// 移动端组件
// ============================================
import WPullRefresh from './components/pull-refresh';
import WLoadMore from './components/load-more';
import WSwipeCell from './components/swipe-cell';
import WActionSheet from './components/action-sheet';
import WPicker from './components/picker';
import WIndexList, { WIndexAnchor } from './components/index-list';
import WSticky from './components/sticky';
import WTabbar, { WTabbarItem } from './components/tabbar';
import WGesture from './components/gesture';
import WKeyboard from './components/keyboard';

// ============================================
// 可视化组件
// ============================================
import WChartLine from './components/chart-line';
import WChartBar from './components/chart-bar';
import WChartPie from './components/chart-pie';
import WChartRadar from './components/chart-radar';
import WChartGauge from './components/chart-gauge';

// ============================================
// 业务组件
// ============================================
import WWatermark from './components/watermark';
import WSearchBar from './components/search-bar';
import WJsonViewer from './components/json-viewer';
import WCaptcha from './components/captcha';

// ============================================
// 组件列表
// ============================================
const components = [
  // UI 基础
  WButton, WInput, WTextarea, WCheckbox, WCheckboxGroup, WRadio, WRadioGroup, WRadioButton,
  WSwitch, WSlider, WRate, WUpload, WColorPicker,
  // 数据展示
  WTable, WCard, WTag, WBadge, WAvatar, WAvatarGroup, WCollapse, WCollapseItem,
  WTimeline, WTimelineItem, WProgress, WCarousel, WCarouselItem, WEmpty,
  WTree, WTreeNode, WList, WListItem, WSkeleton, WSkeletonItem, WImage,
  WCalendar, WCountdown, WQRCode, WWaterfall,
  // 反馈
  WDialog, WDrawer, WTooltip, WNotification, WAlert, WMessageBox, WLoading, WSpinner, WResult,
  // 导航
  WPagination, WMenu, WMenuItem, WSubMenu, WMenuItemGroup, WBreadcrumb, WBreadcrumbItem,
  WSteps, WStep, WTabs, WTabPane, WNavbar, WSidebar, WSidebarItem,
  WDropdown, WDropdownMenu, WDropdownItem, WBacktop, WAnchor, WAnchorLink, WAffix,
  // 表单
  WForm, WFormItem, WSelect, WOption, WDatePicker, WAutocomplete, WCascader,
  WTimePicker, WTransfer, WNumberInput, WMentions, WEditor,
  // 弹层
  WPopover, WPopconfirm, WImagePreview,
  // 布局
  WRow, WCol, WSpace, WDivider, WGrid, WGridItem, WSplitter, WSplitterPanel, WScrollContainer,
  // 移动端
  WPullRefresh, WLoadMore, WSwipeCell, WActionSheet, WPicker,
  WIndexList, WIndexAnchor, WSticky, WTabbar, WTabbarItem, WGesture, WKeyboard,
  // 可视化
  WChartLine, WChartBar, WChartPie, WChartRadar, WChartGauge,
  // 业务
  WWatermark, WSearchBar, WJsonViewer, WCaptcha
];

// ============================================
// 插件安装
// ============================================
const install = function(Vue, options = {}) {
  if (install.installed) return;
  install.installed = true;

  // 设置语言
  if (options.locale) {
    setLocale(options.locale);
  }

  // 注册所有组件
  components.forEach(component => {
    if (component.install) {
      Vue.use(component);
    } else if (component.name) {
      Vue.component(component.name, component);
    }
  });

  // 安装指令
  installDirectives(Vue);

  // 安装国际化
  useLocale(Vue);

  // 挂载全局方法
  Vue.prototype.$toast = Toast;
  Vue.prototype.$message = Message;
  Vue.prototype.$notify = Notification;
  Vue.prototype.$msgbox = MessageBox;
  Vue.prototype.$alert = MessageBox.alert;
  Vue.prototype.$confirm = MessageBox.confirm;
  Vue.prototype.$prompt = MessageBox.prompt;
  Vue.prototype.$loading = WLoading.service;
  Vue.prototype.$imagePreview = WImagePreview.service;

  // 挂载工具函数
  Vue.prototype.$utils = utils;
};

// 自动安装 (浏览器环境)
if (typeof window !== 'undefined' && window.Vue) {
  install(window.Vue);
}

// ============================================
// 导出
// ============================================
export {
  // 安装函数
  install,
  // 工具
  utils, directives, animations, locale, t, setLocale,
  // UI 基础组件
  WButton, WInput, WTextarea, WCheckbox, WCheckboxGroup, WRadio, WRadioGroup, WRadioButton,
  WSwitch, WSlider, WRate, WUpload, WColorPicker,
  // 数据展示组件
  WTable, WCard, WTag, WBadge, WAvatar, WAvatarGroup, WCollapse, WCollapseItem,
  WTimeline, WTimelineItem, WProgress, WCarousel, WCarouselItem, WEmpty,
  WTree, WTreeNode, WList, WListItem, WSkeleton, WSkeletonItem, WImage,
  WCalendar, WCountdown, WQRCode, WWaterfall,
  // 反馈组件
  Toast, Message, WDialog, WDrawer, WTooltip, Notification, WNotification,
  WAlert, MessageBox, WMessageBox, WLoading, WSpinner, WResult,
  // 导航组件
  WPagination, WMenu, WMenuItem, WSubMenu, WMenuItemGroup, WBreadcrumb, WBreadcrumbItem,
  WSteps, WStep, WTabs, WTabPane, WNavbar, WSidebar, WSidebarItem,
  WDropdown, WDropdownMenu, WDropdownItem, WBacktop, WAnchor, WAnchorLink, WAffix,
  // 表单组件
  WForm, WFormItem, WSelect, WOption, WDatePicker, WAutocomplete, WCascader,
  WTimePicker, WTransfer, WNumberInput, WMentions, WEditor,
  // 弹层组件
  WPopover, WPopconfirm, WImagePreview,
  // 布局组件
  WRow, WCol, WSpace, WDivider, WGrid, WGridItem, WSplitter, WSplitterPanel, WScrollContainer,
  // 移动端组件
  WPullRefresh, WLoadMore, WSwipeCell, WActionSheet, WPicker,
  WIndexList, WIndexAnchor, WSticky, WTabbar, WTabbarItem, WGesture, WKeyboard,
  // 可视化组件
  WChartLine, WChartBar, WChartPie, WChartRadar, WChartGauge,
  // 业务组件
  WWatermark, WSearchBar, WJsonViewer, WCaptcha
};

export default {
  version: '2.0.0',
  install,
  // 工具
  utils, directives, animations, locale,
  // 组件
  ...components.reduce((acc, comp) => {
    if (comp.name) acc[comp.name] = comp;
    return acc;
  }, {})
};
