(function () {
  const initialPayload = window.__MINI_PROGRAM_DATA__ || { meta: {}, daily: [], weekly: [] };
  const storageKey = "mini-program-dashboard-data-v2";
  const legacyStorageKey = "mini-program-dashboard-data-v1";
  const panelCollapseStorageKey = "mini-program-dashboard-panel-collapse-v1";
  const cloudConfig = {
    enabled: true,
    url: "https://yephsatbuhlvmkvimkaf.supabase.co",
    key: "sb_publishable_ctXPt4PvGZFxAjyr6pY19Q_l2KjBzXC",
    table: "dashboard_data",
    documentId: "mini_program_dashboard",
  };
  let panelCollapseState = {};
  try {
    panelCollapseState = JSON.parse(localStorage.getItem(panelCollapseStorageKey) || "{}") || {};
  } catch (error) {
    panelCollapseState = {};
  }

  const baseMetricDefs = {
    visit: {
      label: "访问 UV",
      copyKey: "metricVisit",
      dailyPrev: "prevVisitUv",
      dailyCurrent: "visitUv",
      weeklyPrev: "week1VisitUv",
      weeklyCurrent: "week2VisitUv",
    },
    deals: {
      label: "成交量",
      copyKey: "metricDeals",
      dailyPrev: "prevDeals",
      dailyCurrent: "deals",
      weeklyPrev: "week1Deals",
      weeklyCurrent: "week2Deals",
    },
    newOrders: {
      label: "新用户订单",
      copyKey: "metricNewOrders",
      dailyPrev: "prevNewOrders",
      dailyCurrent: "newOrders",
      weeklyPrev: "week1NewOrders",
      weeklyCurrent: "week2NewOrders",
    },
  };

  const defaultStatusOptions = ["正常", "申诉中", "待申诉", "封禁中", "异常", "下架", "未填"];
  const brandCategoryOptions = ["L类", "默认"];
  const gameZoneOptions = ["暗区突围", "无畏契约", "和平精英", "三角洲行动"];
  const businessTypeOptions = ["standard", "rent"];
  const collapsiblePanels = [
    { key: "dailyBrandRank", selector: ".trend-panel" },
    { key: "weeklyOwner", selector: ".weekly-panel" },
    { key: "ownerRank", selector: ".ranking-panel" },
    { key: "movers", selector: ".mover-panel" },
    { key: "rent", selector: ".rent-panel" },
  ];

  const dailyHeaderDefaults = [
    "选择",
    "日期",
    "品牌",
    "品牌类别",
    "游戏分区",
    "负责人",
    "状态",
    "对比 UV",
    "今日 UV",
    "UV 环比",
    "对比成交",
    "今日成交",
    "成交环比",
    "对比新单",
    "今日新单",
    "新单环比",
    "备注",
    "",
  ];

  const weeklyHeaderDefaults = [
    "选择",
    "品牌",
    "品牌类别",
    "游戏分区",
    "负责人",
    "状态",
    "上周 UV",
    "本周 UV",
    "UV 环比",
    "上周成交",
    "本周成交",
    "成交环比",
    "上周新单",
    "本周新单",
    "新单环比",
    "分类",
    "",
  ];

  const defaultCopy = {
    eyebrow: "Mini Program Operations",
    title: "6月份小程序数据驾驶舱",
    saveButton: "保存",
    exportButton: "导出",
    importButton: "导入",
    resetButton: "恢复",
    syncButton: "同步",
    savingCloudButton: "保存中",
    syncingCloudButton: "同步中",
    dataEditButton: "数据编辑",
    brandManageButton: "品牌管理",
    copyButton: "文案",
    brandManageTitle: "品牌管理",
    brandManageHint: "按负责人管理品牌；改名、删除、新增会同步到每日和每周数据",
    brandManageOwnerLabel: "负责人",
    brandManageNewBrandLabel: "新增品牌",
    brandManageBrandPlaceholder: "输入品牌名称",
    brandManageCategoryLabel: "品牌类别",
    brandManageGameZoneLabel: "游戏分区",
    brandManageBusinessTypeLabel: "业务类型",
    brandManageStatusLabel: "状态",
    brandManageAddButton: "添加品牌",
    brandManageDeleteButton: "删除",
    businessStandard: "常规",
    businessRent: "租号",
    brandManageNoBrands: "当前负责人暂无品牌",
    brandManageDuplicateToast: "该负责人已存在这个品牌",
    brandManageEmptyToast: "请输入品牌名称",
    brandManageAddedToast: "已添加品牌",
    brandManageRenamedToast: "已更新品牌名称",
    brandManageCategoryUpdatedToast: "已更新品牌类别",
    brandManageGameZoneUpdatedToast: "已更新游戏分区",
    brandManageBusinessUpdatedToast: "已更新业务类型",
    brandManageDeletedToast: "已删除品牌",
    collapseButton: "收起",
    expandButton: "展开",
    filterMetric: "指标",
    filterDate: "日期",
    filterWeekDate: "周日期",
    filterOwner: "负责人",
    filterStatus: "状态",
    filterBrand: "品牌",
    searchPlaceholder: "搜索品牌",
    allDates: "全部日期",
    allWeekDates: "全部周日期",
    latestDatePrefix: "最新日期",
    latestWeekPrefix: "最新周",
    allOwners: "全部负责人",
    allStatuses: "全部状态",
    noDate: "无",
    noOwner: "未填",
    rowUnit: "行",
    currentFilter: "当前筛选",
    dailyTrendTitle: "每日品牌新用户订单排行榜前10",
    weeklyOwnerTitle: "周度负责人对比",
    moverTitle: "品牌环比波动",
    ownerNewOrderRankTitle: "每日新用户订单排行榜",
    dailyTab: "每日明细",
    weeklyTab: "每周明细",
    dailySectionTitle: "每日数据环比",
    weeklySectionTitle: "每周品牌环比",
    addDaily: "新增每日行",
    deleteSelectedDaily: "删除选中",
    copySourceDateLabel: "来源日期",
    confirmDailyDateButton: "确认",
    copySelectedDateDaily: "复制指定日期的数据并新建",
    addWeekly: "新增每周行",
    deleteSelectedWeekly: "删除选中",
    copySourceWeeklyDateLabel: "来源区间",
    confirmWeeklyDateButton: "确认",
    copySelectedDateWeekly: "复制指定区间的数据并新建",
    autoWeeklyButton: "自动生成每周",
    autoWeeklyToast: "已根据每日数据生成每周汇总",
    selectedCountText: "已选",
    noSelectedDailyToast: "请先选择要删除的数据",
    deletedSelectedDailyToast: "已删除选中数据",
    noSelectedWeeklyToast: "请先选择要删除的每周数据",
    deletedSelectedWeeklyToast: "已删除选中每周数据",
    noSourceDateDataToast: "未找到来源日期数据",
    copiedSourceDateToast: "已复制指定日期数据并新建",
    copiedSourceDatePartialToast: "已复制可新增的数据，已存在的品牌未重复创建",
    targetAlreadyExistsToast: "目标日期已存在这些品牌，未重复创建",
    metricPasteToast: "已导入多列数据",
    metricPasteNoDataToast: "没有可导入的数值数据",
    rowDragTitle: "拖拽排序",
    rowDragToast: "已保存拖拽排序",
    detailBrandSyncedToast: "品牌名称已同步",
    copyPanelTitle: "页面文案自定义",
    copyPanelHint: "修改后会保存到当前浏览器；导出 JSON 时会一并带出。",
    statusOptionsLabel: "状态下拉选项",
    statusOptionsHint: "用 | 分隔，例如：正常 | 申诉中 | 封禁中",
    dailyHeadersLabel: "每日表头",
    weeklyHeadersLabel: "每周表头",
    metricVisit: "访问 UV",
    metricDeals: "成交量",
    metricNewOrders: "新用户订单",
    todayLabel: "今日",
    previousDayLabel: "上周同日",
    weeklyCurrentLabel: "6月8日-6月14日",
    weeklyPreviousLabel: "对比 6月1日-6月7日",
    noWeeklyMetric: "周表没有该指标字段",
    noDailyData: "当前筛选下没有每日数据",
    noWeeklyData: "当前筛选下没有每周数据",
    noMovers: "当前筛选下没有可计算的环比",
    rentPanelTitle: "租号数据",
    rentVisitUvTitle: "租号访问 UV",
    rentUvRateTitle: "租号 UV 环比",
    rentBrandCountTitle: "租号品牌",
    rentOwnerCountTitle: "负责人",
    rentRankTitle: "租号访问 UV Top",
    noRentData: "当前筛选下没有租号数据",
    newValue: "新增",
    emptyValue: "—",
    kpiDailyTotal: "当日合计",
    kpiDailyRate: "日环比",
    kpiWeeklyTotal: "本周合计",
    kpiWeeklyRate: "周环比",
    kpiActiveBrands: "活跃品牌",
    newOrderKpiDailyTotal: "新单当日合计",
    newOrderKpiDailyRate: "新单日环比",
    newOrderKpiWeeklyTotal: "新单本周合计",
    newOrderKpiWeeklyRate: "新单周环比",
    newOrderKpiActiveBrands: "有新单品牌",
    sourceDaily: "每日",
    sourceWeekly: "每周",
    deleteTitle: "删除",
    resetConfirm: "恢复源表数据会清除当前浏览器里的编辑。",
    savedToast: "已保存编辑",
    cloudSynced: "云端已同步",
    cloudLocalOnly: "本机数据",
    cloudLoading: "正在读取云端",
    cloudSaving: "正在保存云端",
    cloudNoDataToast: "云端暂无数据，请先保存一次",
    cloudLoadedToast: "已同步云端数据",
    cloudSavedToast: "已保存到云端",
    cloudLocalNewerToast: "本机数据比云端新，未自动覆盖",
    cloudLoadFailToast: "云端同步失败，请检查 Supabase 表和网络",
    cloudSaveFailToast: "本机已保存，云端保存失败",
    resetToast: "已恢复源表数据",
    importFailToast: "导入失败，文件格式不匹配",
    newBrand: "新品牌",
    sameDayCompare: "上周同日",
    dailyHeaders: dailyHeaderDefaults.join(" | "),
    weeklyHeaders: weeklyHeaderDefaults.join(" | "),
  };

  const copyFieldGroups = [
    {
      title: "顶部与按钮",
      fields: [
        ["eyebrow", "顶部英文"],
        ["title", "页面标题"],
        ["saveButton", "保存按钮"],
        ["exportButton", "导出按钮"],
        ["importButton", "导入按钮"],
        ["resetButton", "恢复按钮"],
        ["syncButton", "同步按钮"],
        ["savingCloudButton", "保存中按钮"],
        ["syncingCloudButton", "同步中按钮"],
        ["cloudSynced", "云端已同步提示"],
        ["cloudLocalOnly", "本机数据提示"],
        ["cloudLoading", "读取云端提示"],
        ["cloudSaving", "保存云端提示"],
        ["cloudNoDataToast", "云端无数据提示"],
        ["cloudLoadedToast", "云端同步成功提示"],
        ["cloudSavedToast", "云端保存成功提示"],
        ["cloudLocalNewerToast", "本机较新提示"],
        ["cloudLoadFailToast", "云端同步失败提示"],
        ["cloudSaveFailToast", "云端保存失败提示"],
        ["dataEditButton", "数据编辑按钮"],
        ["brandManageButton", "品牌管理按钮"],
        ["copyButton", "文案按钮"],
        ["brandManageTitle", "品牌管理标题"],
        ["brandManageHint", "品牌管理说明"],
        ["brandManageOwnerLabel", "品牌管理负责人标签"],
        ["brandManageNewBrandLabel", "新增品牌标签"],
        ["brandManageBrandPlaceholder", "品牌名称输入占位"],
        ["brandManageCategoryLabel", "品牌类别标签"],
        ["brandManageGameZoneLabel", "游戏分区标签"],
        ["brandManageBusinessTypeLabel", "业务类型标签"],
        ["brandManageStatusLabel", "状态标签"],
        ["brandManageAddButton", "添加品牌按钮"],
        ["brandManageDeleteButton", "删除品牌按钮"],
        ["businessStandard", "常规业务"],
        ["businessRent", "租号业务"],
        ["brandManageNoBrands", "暂无品牌提示"],
      ],
    },
    {
      title: "筛选与导航",
      fields: [
        ["filterMetric", "指标筛选"],
        ["filterDate", "日期筛选"],
        ["filterWeekDate", "周日期筛选"],
        ["filterOwner", "负责人筛选"],
        ["filterStatus", "状态筛选"],
        ["filterBrand", "品牌搜索"],
        ["searchPlaceholder", "搜索占位"],
        ["allWeekDates", "全部周日期"],
        ["latestWeekPrefix", "最新周"],
        ["dailyTab", "每日标签"],
        ["weeklyTab", "每周标签"],
      ],
    },
    {
      title: "图表与区块",
      fields: [
        ["dailyTrendTitle", "品牌新单排行标题"],
        ["weeklyOwnerTitle", "周度对比标题"],
        ["moverTitle", "品牌波动标题"],
        ["ownerNewOrderRankTitle", "新单排行标题"],
        ["dailySectionTitle", "每日表标题"],
        ["weeklySectionTitle", "每周表标题"],
        ["addDaily", "新增每日按钮"],
        ["deleteSelectedDaily", "删除选中按钮"],
        ["copySourceDateLabel", "来源日期标签"],
        ["confirmDailyDateButton", "每日日期确认按钮"],
        ["copySelectedDateDaily", "复制指定日期按钮"],
        ["addWeekly", "新增每周按钮"],
        ["deleteSelectedWeekly", "每周删除选中按钮"],
        ["copySourceWeeklyDateLabel", "每周来源区间标签"],
        ["confirmWeeklyDateButton", "每周区间确认按钮"],
        ["copySelectedDateWeekly", "每周复制指定区间按钮"],
        ["autoWeeklyButton", "自动生成每周按钮"],
        ["autoWeeklyToast", "自动生成每周提示"],
        ["collapseButton", "收起按钮"],
        ["expandButton", "展开按钮"],
        ["rentPanelTitle", "租号板块标题"],
        ["rentVisitUvTitle", "租号访问 UV"],
        ["rentUvRateTitle", "租号 UV 环比"],
        ["rentBrandCountTitle", "租号品牌数"],
        ["rentOwnerCountTitle", "租号负责人数"],
        ["rentRankTitle", "租号排行标题"],
        ["noRentData", "无租号数据提示"],
      ],
    },
    {
      title: "指标与 KPI",
      fields: [
        ["metricVisit", "访问指标名"],
        ["metricDeals", "成交指标名"],
        ["metricNewOrders", "新单指标名"],
        ["kpiDailyTotal", "当日合计"],
        ["kpiDailyRate", "日环比"],
        ["kpiWeeklyTotal", "本周合计"],
        ["kpiWeeklyRate", "周环比"],
        ["kpiActiveBrands", "活跃品牌"],
        ["newOrderKpiDailyTotal", "新单当日合计"],
        ["newOrderKpiDailyRate", "新单日环比"],
        ["newOrderKpiWeeklyTotal", "新单本周合计"],
        ["newOrderKpiWeeklyRate", "新单周环比"],
        ["newOrderKpiActiveBrands", "有新单品牌"],
      ],
    },
    {
      title: "操作提示",
      fields: [
        ["noSourceDateDataToast", "无来源数据"],
        ["copiedSourceDateToast", "复制成功"],
        ["copiedSourceDatePartialToast", "部分复制"],
        ["targetAlreadyExistsToast", "目标已存在"],
        ["metricPasteToast", "多列数据导入成功"],
        ["metricPasteNoDataToast", "多列数据无效提示"],
        ["rowDragTitle", "拖拽排序提示"],
        ["rowDragToast", "拖拽排序成功"],
        ["detailBrandSyncedToast", "明细品牌同步提示"],
        ["noSelectedDailyToast", "未选数据"],
        ["deletedSelectedDailyToast", "删除成功"],
        ["noSelectedWeeklyToast", "每周未选数据"],
        ["deletedSelectedWeeklyToast", "每周删除成功"],
        ["brandManageDuplicateToast", "品牌重复提示"],
        ["brandManageEmptyToast", "品牌为空提示"],
        ["brandManageAddedToast", "添加品牌提示"],
        ["brandManageRenamedToast", "品牌改名提示"],
        ["brandManageCategoryUpdatedToast", "品牌类别更新提示"],
        ["brandManageGameZoneUpdatedToast", "游戏分区更新提示"],
        ["brandManageBusinessUpdatedToast", "业务类型更新提示"],
        ["brandManageDeletedToast", "删除品牌提示"],
      ],
    },
  ];

  let data = loadData();
  let cloudState = {
    busy: "",
    message: "",
    error: "",
    lastSyncedAt: data.meta.cloudSyncedAt || "",
    lastCloudUpdatedAt: data.meta.cloudUpdatedAt || "",
  };
  let filters = {
    metric: "visit",
    date: "latest",
    weekDate: "all",
    owner: "all",
    status: "all",
    query: "",
  };
  let copySourceDate = null;
  let copyWeeklySourceDate = null;
  let brandManageOwner = null;
  let rowDragState = null;
  const defaultTableSort = {
    daily: { field: "date", direction: "desc" },
    weekly: { field: "brand", direction: "asc" },
  };
  const tableSort = {
    daily: data.meta.tableSort?.daily || defaultTableSort.daily,
    weekly: data.meta.tableSort?.weekly || defaultTableSort.weekly,
  };
  const selectedDailyIds = new Set();
  const selectedWeeklyIds = new Set();
  const metricPasteFields = {
    daily: ["prevVisitUv", "visitUv", "prevDeals", "deals", "prevNewOrders", "newOrders"],
    weekly: ["week1VisitUv", "week2VisitUv", "week1Deals", "week2Deals", "week1NewOrders", "week2NewOrders"],
  };

  const els = {
    sourceLine: document.getElementById("sourceLine"),
    metricSelect: document.getElementById("metricSelect"),
    dateSelect: document.getElementById("dateSelect"),
    weekDateSelect: document.getElementById("weekDateSelect"),
    ownerSelect: document.getElementById("ownerSelect"),
    statusSelect: document.getElementById("statusSelect"),
    searchInput: document.getElementById("searchInput"),
    kpiGrid: document.getElementById("kpiGrid"),
    dailyTrendChart: document.getElementById("dailyTrendChart"),
    weeklyOwnerChart: document.getElementById("weeklyOwnerChart"),
    dailyChartMeta: document.getElementById("dailyChartMeta"),
    weeklyChartMeta: document.getElementById("weeklyChartMeta"),
    ownerRankMeta: document.getElementById("ownerRankMeta"),
    ownerRankList: document.getElementById("ownerRankList"),
    moverMeta: document.getElementById("moverMeta"),
    moverList: document.getElementById("moverList"),
    rentMeta: document.getElementById("rentMeta"),
    rentStats: document.getElementById("rentStats"),
    dailyTable: document.getElementById("dailyTable"),
    weeklyTable: document.getElementById("weeklyTable"),
    dailyCount: document.getElementById("dailyCount"),
    weeklyCount: document.getElementById("weeklyCount"),
    toast: document.getElementById("toast"),
    importFile: document.getElementById("importFile"),
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadData() {
    const fresh = clone(initialPayload);
    for (const key of [storageKey, legacyStorageKey]) {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "null");
        if (saved && saved.meta && saved.meta.sourceGeneratedAt === fresh.meta.generatedAt) {
          const normalized = ensureData(saved);
          if (key === legacyStorageKey) {
            localStorage.setItem(storageKey, JSON.stringify(normalized));
          }
          return normalized;
        }
      } catch (error) {
        console.warn(error);
      }
    }
    return ensureData({
      meta: {
        ...fresh.meta,
        sourceGeneratedAt: fresh.meta.generatedAt,
      },
      daily: fresh.daily || [],
      weekly: fresh.weekly || [],
    });
  }

  function ensureData(payload) {
    payload.meta = payload.meta || {};
    payload.meta.copy = { ...defaultCopy, ...(payload.meta.copy || {}) };
    delete payload.meta.copy.metricConsult;
    delete payload.meta.copy.noWeeklyConsult;
    if (payload.meta.copy.dailyTrendTitle === "每日趋势") {
      payload.meta.copy.dailyTrendTitle = defaultCopy.dailyTrendTitle;
    }
    if (payload.meta.copy.copySelectedDateWeekly === "复制指定日期的数据并新建") {
      payload.meta.copy.copySelectedDateWeekly = defaultCopy.copySelectedDateWeekly;
    }
    if (String(payload.meta.copy.dailyHeaders || "").split("|").length !== dailyHeaderDefaults.length) {
      payload.meta.copy.dailyHeaders = defaultCopy.dailyHeaders;
    }
    if (String(payload.meta.copy.weeklyHeaders || "").split("|").length !== weeklyHeaderDefaults.length) {
      payload.meta.copy.weeklyHeaders = defaultCopy.weeklyHeaders;
    }
    payload.meta.statusOptions = unique([
      ...defaultStatusOptions,
      ...(payload.meta.statusOptions || []),
      ...(payload.daily || []).map((row) => row.status),
      ...(payload.weekly || []).map((row) => row.status),
    ]);
    payload.daily = (payload.daily || []).map((row) => normalizeDailyRow(row));
    payload.weekly = (payload.weekly || []).map((row) => normalizeWeeklyRow(row, payload.meta.copy));
    return payload;
  }

  function inferBrandCategory(row) {
    const raw = `${row.brand || ""} ${row.category || ""} ${row.brandCategory || ""}`;
    if (/L类|Ｌ类/i.test(raw)) return "L类";
    if (brandCategoryOptions.includes(row.brandCategory)) return row.brandCategory;
    return "默认";
  }

  function inferBusinessType(row) {
    if (businessTypeOptions.includes(row.businessType)) return row.businessType;
    const raw = `${row.brand || ""} ${row.category || ""} ${row.brandCategory || ""} ${Array.isArray(row.gameZone) ? row.gameZone.join(" ") : row.gameZone || ""}`;
    return /租\s*号|租号|号商|商行/.test(raw) ? "rent" : "standard";
  }

  function businessTypeLabel(value) {
    return value === "rent" ? t("businessRent") : t("businessStandard");
  }

  function businessTypeSelectOptions(value) {
    return businessTypeOptions.map((item) => ({ value: item, label: businessTypeLabel(item) }));
  }

  function isRentRow(row) {
    return inferBusinessType(row) === "rent";
  }

  function cleanGameZones(value) {
    const raw = Array.isArray(value) ? value.join("、") : String(value ?? "");
    if (!raw.trim()) return [];
    const parts = raw
      .split(/[、,，|/;；\s]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    return gameZoneOptions.filter((zone) => parts.includes(zone) || raw.includes(zone));
  }

  function normalizeGameZones(value, useFallback = true) {
    const zones = cleanGameZones(value);
    return zones.length || !useFallback ? zones : [gameZoneOptions[0]];
  }

  function inferGameZone(row) {
    const raw = `${row.gameZone || ""} ${row.category || ""} ${row.brandCategory || ""} ${row.brand || ""}`;
    const explicit = normalizeGameZones(row.gameZone, false);
    if (explicit.length) return explicit;
    const inferred = normalizeGameZones(raw, false);
    return inferred.length ? inferred : [gameZoneOptions[0]];
  }

  function gameZoneLabel(value) {
    return normalizeGameZones(value).join("、");
  }

  function mergeGameZones(...values) {
    const selected = new Set(values.flatMap((value) => normalizeGameZones(value, false)));
    return selected.size ? gameZoneOptions.filter((zone) => selected.has(zone)) : [gameZoneOptions[0]];
  }

  function normalizeDailyRow(row) {
    const info = dateInfo(row.date || row.dateLabel || todayIso());
    const normalized = {
      ...row,
      brandCategory: inferBrandCategory(row),
      businessType: inferBusinessType(row),
      gameZone: inferGameZone(row),
      date: info.iso,
      dateLabel: row.dateLabel || info.label,
      dateSort: row.dateSort || info.sort,
      compareLabel: row.compareLabel || compareLabel(info.iso),
    };
    delete normalized.prevConsultUv;
    delete normalized.consultUv;
    return normalized;
  }

  function normalizeWeeklyRow(row, copy = defaultCopy) {
    const range = row.sourceDate && row.sourceEndDate ? dateRangeFromBounds(row.sourceDate, row.sourceEndDate) : defaultWeeklyRange(copy);
    return {
      ...row,
      brandCategory: inferBrandCategory(row),
      businessType: inferBusinessType(row),
      gameZone: inferGameZone(row),
      sourceDate: row.sourceDate || range.startIso,
      sourceEndDate: row.sourceEndDate || range.endIso,
      sourceDateLabel: row.sourceDateLabel || range.label,
    };
  }

  function persist(showMessage = false, options = {}) {
    if (!options.skipWeeklySync) syncWeeklyFromDaily(false);
    data.meta.savedAt = new Date().toISOString();
    data.meta.sourceGeneratedAt = initialPayload.meta.generatedAt;
    localStorage.setItem(storageKey, JSON.stringify(data));
    if (showMessage) showToast(t("savedToast"));
  }

  function applyDataPayload(payload) {
    data = ensureData(payload);
    syncWeeklyFromDaily(false);
    tableSort.daily = data.meta.tableSort?.daily || defaultTableSort.daily;
    tableSort.weekly = data.meta.tableSort?.weekly || defaultTableSort.weekly;
    selectedDailyIds.clear();
    selectedWeeklyIds.clear();
  }

  function cloudReady() {
    return Boolean(cloudConfig.enabled && cloudConfig.url && cloudConfig.key && cloudConfig.table && cloudConfig.documentId);
  }

  function cloudApiUrl(query = "") {
    const baseUrl = cloudConfig.url.replace(/\/$/, "");
    return `${baseUrl}/rest/v1/${cloudConfig.table}${query}`;
  }

  function cloudHeaders(extra = {}) {
    return {
      apikey: cloudConfig.key,
      Authorization: `Bearer ${cloudConfig.key}`,
      ...extra,
    };
  }

  function timestampValue(value) {
    const time = Date.parse(value || "");
    return Number.isFinite(time) ? time : 0;
  }

  function formatSyncTime(value) {
    const time = timestampValue(value);
    if (!time) return "";
    return new Date(time).toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function readResponseMessage(response) {
    const text = await response.text();
    if (!text) return `${response.status} ${response.statusText}`;
    try {
      const json = JSON.parse(text);
      return json.message || json.error || text;
    } catch (error) {
      return text;
    }
  }

  function cloudStatusText() {
    if (!cloudReady()) return t("cloudLocalOnly");
    if (cloudState.busy === "loading") return t("cloudLoading");
    if (cloudState.busy === "saving") return t("cloudSaving");
    if (cloudState.error) return cloudState.error;
    if (cloudState.message) return cloudState.message;
    const syncedAt = cloudState.lastSyncedAt || data.meta.cloudSyncedAt;
    if (syncedAt) return `${t("cloudSynced")} ${formatSyncTime(syncedAt)}`;
    return t("cloudLocalOnly");
  }

  function cloudStatusHtml() {
    const className = ["cloud-chip"];
    if (cloudState.busy) className.push("is-busy");
    if (cloudState.error) className.push("is-error");
    if (cloudState.lastSyncedAt && !cloudState.error && !cloudState.busy) className.push("is-synced");
    return `<span class="${className.join(" ")}">${escapeHtml(cloudStatusText())}</span>`;
  }

  function renderCloudControls() {
    const syncButton = document.getElementById("cloudSyncBtn");
    const saveButton = document.getElementById("saveBtn");
    const isBusy = Boolean(cloudState.busy);
    if (syncButton) {
      syncButton.disabled = isBusy;
      syncButton.textContent = cloudState.busy === "loading" ? t("syncingCloudButton") : t("syncButton");
      syncButton.title = syncButton.textContent;
    }
    if (saveButton) {
      saveButton.disabled = cloudState.busy === "saving";
      saveButton.textContent = cloudState.busy === "saving" ? t("savingCloudButton") : t("saveButton");
      saveButton.title = saveButton.textContent;
    }
  }

  function cloudUpdatedFrom(row, payload) {
    return row?.updated_at || payload?.meta?.cloudUpdatedAt || payload?.meta?.savedAt || "";
  }

  async function loadCloudData({ silent = false, initial = false, force = false } = {}) {
    if (!cloudReady()) return false;
    cloudState.busy = "loading";
    cloudState.error = "";
    cloudState.message = "";
    renderSourceLine();
    renderCloudControls();

    try {
      const query = `?id=eq.${encodeURIComponent(cloudConfig.documentId)}&select=id,payload,updated_at,updated_by`;
      const response = await fetch(cloudApiUrl(query), {
        method: "GET",
        headers: cloudHeaders(),
      });
      if (!response.ok) throw new Error(await readResponseMessage(response));

      const rows = await response.json();
      const row = rows[0];
      if (!row || !row.payload) {
        cloudState.message = t("cloudNoDataToast");
        if (!silent) showToast(t("cloudNoDataToast"));
        return false;
      }

      const remotePayload = ensureData(clone(row.payload));
      const remoteUpdated = cloudUpdatedFrom(row, remotePayload);
      const localUpdated = data.meta.savedAt || data.meta.cloudSyncedAt || "";
      const shouldApply = force || !initial || timestampValue(remoteUpdated) > timestampValue(localUpdated);

      cloudState.lastCloudUpdatedAt = remoteUpdated;
      if (shouldApply) {
        remotePayload.meta.sourceGeneratedAt = initialPayload.meta.generatedAt;
        remotePayload.meta.cloudDocumentId = cloudConfig.documentId;
        remotePayload.meta.cloudUpdatedAt = remoteUpdated;
        remotePayload.meta.cloudSyncedAt = new Date().toISOString();
        applyDataPayload(remotePayload);
        localStorage.setItem(storageKey, JSON.stringify(data));
        cloudState.lastSyncedAt = data.meta.cloudSyncedAt;
        cloudState.message = "";
        populateControls();
        render();
        if (!silent) showToast(t("cloudLoadedToast"));
      } else {
        cloudState.message = t("cloudLocalNewerToast");
        if (!silent) showToast(t("cloudLocalNewerToast"));
      }
      return shouldApply;
    } catch (error) {
      console.warn(error);
      cloudState.error = t("cloudLoadFailToast");
      if (!silent) showToast(t("cloudLoadFailToast"));
      return false;
    } finally {
      cloudState.busy = "";
      renderSourceLine();
      renderCloudControls();
    }
  }

  async function saveCloudData(showMessage = false) {
    if (!cloudReady()) {
      if (showMessage) showToast(t("savedToast"));
      return false;
    }
    cloudState.busy = "saving";
    cloudState.error = "";
    cloudState.message = "";
    renderSourceLine();
    renderCloudControls();

    try {
      const now = new Date().toISOString();
      const payload = ensureData(clone(data));
      payload.meta.sourceGeneratedAt = initialPayload.meta.generatedAt;
      payload.meta.cloudDocumentId = cloudConfig.documentId;
      payload.meta.cloudUpdatedAt = now;
      payload.meta.cloudSyncedAt = now;
      payload.meta.savedAt = now;

      const response = await fetch(cloudApiUrl("?on_conflict=id"), {
        method: "POST",
        headers: cloudHeaders({
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=representation",
        }),
        body: JSON.stringify({
          id: cloudConfig.documentId,
          payload,
          updated_at: now,
          updated_by: "网页用户",
        }),
      });
      if (!response.ok) throw new Error(await readResponseMessage(response));

      applyDataPayload(payload);
      localStorage.setItem(storageKey, JSON.stringify(data));
      cloudState.lastCloudUpdatedAt = now;
      cloudState.lastSyncedAt = now;
      cloudState.message = "";
      populateControls();
      render();
      if (showMessage) showToast(t("cloudSavedToast"));
      return true;
    } catch (error) {
      console.warn(error);
      cloudState.error = t("cloudSaveFailToast");
      if (showMessage) showToast(t("cloudSaveFailToast"));
      return false;
    } finally {
      cloudState.busy = "";
      renderSourceLine();
      renderCloudControls();
    }
  }

  async function saveCurrentData() {
    persist(false);
    await saveCloudData(true);
  }

  function initCloudSync() {
    loadCloudData({ silent: true, initial: true });
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 1900);
  }

  function t(key) {
    return data.meta.copy[key] ?? defaultCopy[key] ?? key;
  }

  function unique(values) {
    return Array.from(new Set(values.filter((value) => value !== null && value !== undefined && value !== ""))).sort(
      (a, b) => String(a).localeCompare(String(b), "zh-CN"),
    );
  }

  function num(value) {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(String(value).replace(/,/g, "").trim());
    return Number.isFinite(parsed) ? parsed : null;
  }

  function isNumericText(value) {
    const text = String(value ?? "").trim();
    return text === "" || num(text) !== null;
  }

  function hasNumericValue(values) {
    return values.some((value) => {
      const text = String(value ?? "").trim();
      return text !== "" && num(text) !== null;
    });
  }

  function isRateText(value) {
    return /%|环比|新增/.test(String(value ?? ""));
  }

  function safe(value) {
    const parsed = num(value);
    return parsed === null ? 0 : parsed;
  }

  function fmt(value) {
    const parsed = num(value);
    if (parsed === null) return "";
    return Math.round(parsed).toLocaleString("zh-CN");
  }

  function fmtK(value) {
    const parsed = safe(value);
    if (Math.abs(parsed) >= 10000) return `${(parsed / 10000).toFixed(1)}万`;
    return Math.round(parsed).toLocaleString("zh-CN");
  }

  function pct(prev, current) {
    const p = num(prev);
    const c = num(current);
    if (p === null || c === null) return null;
    if (p === 0 && c === 0) return 0;
    if (p === 0 && c > 0) return Infinity;
    if (p === 0) return null;
    return (c - p) / p;
  }

  function fmtPct(value) {
    if (value === Infinity) return t("newValue");
    if (value === null || value === undefined || Number.isNaN(value)) return t("emptyValue");
    const sign = value > 0 ? "+" : "";
    return `${sign}${(value * 100).toFixed(1)}%`;
  }

  function pctClass(value) {
    if (value === Infinity || value > 0) return "positive";
    if (value < 0) return "negative";
    return "";
  }

  function statusClass(value) {
    const text = String(value || "");
    if (/封禁|异常|下架/.test(text)) return "status-pill status-bad";
    if (/申诉|待|未/.test(text)) return "status-pill status-warn";
    return "status-pill";
  }

  function optionHtml(value, label, selectedValue) {
    const selectedValues = Array.isArray(selectedValue) ? selectedValue.map(String) : [String(selectedValue)];
    return `<option value="${escapeAttr(value)}" ${selectedValues.includes(String(value)) ? "selected" : ""}>${escapeHtml(label)}</option>`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/'/g, "&#039;");
  }

  function todayIso() {
    const today = new Date();
    return dateToIso(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  }

  function currentYear() {
    return new Date().getFullYear();
  }

  function dateToIso(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function parseDate(value) {
    if (value instanceof Date) return value;
    const raw = String(value || "");
    const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    const cnMatch = raw.match(/(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日/);
    if (cnMatch) return new Date(Number(cnMatch[1] || currentYear()), Number(cnMatch[2]) - 1, Number(cnMatch[3]));
    return new Date(currentYear(), 0, 1);
  }

  function dateInfo(value) {
    const date = parseDate(value);
    return {
      iso: dateToIso(date),
      label: `${date.getMonth() + 1}月${date.getDate()}日`,
      sort: (date.getMonth() + 1) * 100 + date.getDate(),
    };
  }

  function compareLabel(iso) {
    const date = parseDate(iso);
    date.setDate(date.getDate() - 7);
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  function shiftDateIso(iso, days) {
    const date = parseDate(iso);
    date.setDate(date.getDate() + days);
    return dateToIso(date);
  }

  function dateRangeInfo(startIso, days = 7) {
    const start = dateInfo(startIso);
    const end = dateInfo(shiftDateIso(start.iso, days - 1));
    return dateRangeFromBounds(start.iso, end.iso);
  }

  function dateRangeFromBounds(startIso, endIso) {
    const start = dateInfo(startIso);
    const end = dateInfo(endIso);
    return {
      startIso: start.iso,
      endIso: end.iso,
      label: `${start.label}—${end.label}`,
      sort: start.sort,
    };
  }

  function rangeFromLabel(label) {
    const match = String(label || "").match(/(\d{1,2})月(\d{1,2})日\s*[-—–至到]\s*(?:(\d{1,2})月)?(\d{1,2})日/);
    if (!match) return null;
    const startMonth = Number(match[1]);
    const startDay = Number(match[2]);
    const endMonth = Number(match[3] || match[1]);
    const endDay = Number(match[4]);
    const startIso = dateToIso(new Date(currentYear(), startMonth - 1, startDay));
    const endIso = dateToIso(new Date(currentYear(), endMonth - 1, endDay));
    return dateRangeFromBounds(startIso, endIso);
  }

  function defaultWeeklyRange(copy = defaultCopy) {
    return rangeFromLabel(copy.weeklyCurrentLabel) || dateRangeInfo(weekRangeStartIso(todayIso()));
  }

  function weekRangeStartIso(iso) {
    const date = parseDate(iso);
    const day = date.getDay();
    const offset = day === 0 ? -6 : 1 - day;
    date.setDate(date.getDate() + offset);
    return dateToIso(date);
  }

  function yearDateOptions() {
    const year = currentYear();
    const start = new Date(year, 0, 1);
    const options = [];
    for (let date = new Date(start); date.getFullYear() === year; date.setDate(date.getDate() + 1)) {
      const info = dateInfo(date);
      options.push({ value: info.iso, label: info.label, sort: info.sort });
    }
    return options;
  }

  function yearWeekRangeOptions() {
    return yearDateOptions().map((item) => {
      const range = dateRangeInfo(item.value);
      return { value: range.startIso, label: range.label, sort: range.sort };
    });
  }

  function latestDate() {
    const datedRows = data.daily.filter((row) => row.date).sort((a, b) => b.dateSort - a.dateSort);
    return datedRows[0]?.date || todayIso();
  }

  function activeDateValue() {
    return filters.date === "latest" ? latestDate() : filters.date;
  }

  function activeWeekRangeValue() {
    return filters.weekDate === "latest" ? weekRangeStartIso(latestDate()) : filters.weekDate;
  }

  function activeWeekRange() {
    const value = activeWeekRangeValue();
    return value === "all" ? null : dateRangeInfo(value);
  }

  function metricLabel(key) {
    const def = baseMetricDefs[key];
    return t(def.copyKey) || def.label;
  }

  function statusOptions() {
    return unique([
      ...defaultStatusOptions,
      ...(data.meta.statusOptions || []),
      ...data.daily.map((row) => row.status),
      ...data.weekly.map((row) => row.status),
    ]);
  }

  function ownerOptions() {
    return unique([
      t("noOwner"),
      ...data.daily.map((row) => row.owner),
      ...data.weekly.map((row) => row.owner),
    ]);
  }

  function activeBrandManageOwner() {
    const owners = ownerOptions();
    const preferred = filters.owner !== "all" ? filters.owner : null;
    if (brandManageOwner && owners.includes(brandManageOwner)) return brandManageOwner;
    if (preferred && owners.includes(preferred)) return preferred;
    return owners[0] || t("noOwner");
  }

  function ownerBrands(owner) {
    const map = new Map();
    [
      ...data.daily.map((row) => ({ ...row, source: "daily" })),
      ...data.weekly.map((row) => ({ ...row, source: "weekly" })),
    ].forEach((row) => {
      if (row.owner !== owner) return;
      const brand = String(row.brand || "").trim();
      if (!brand) return;
      if (!map.has(brand)) {
        map.set(brand, {
          brand,
          brandCategory: row.brandCategory || "默认",
          businessType: inferBusinessType(row),
          gameZone: inferGameZone(row),
          status: row.status || defaultStatusOptions[0],
          dailyCount: 0,
          weeklyCount: 0,
        });
      }
      const item = map.get(brand);
      if ((!item.brandCategory || item.brandCategory === "默认") && row.brandCategory) {
        item.brandCategory = row.brandCategory;
      }
      if (inferBusinessType(row) === "rent") item.businessType = "rent";
      item.gameZone = mergeGameZones(item.gameZone, row.gameZone);
      if (!item.status && row.status) item.status = row.status;
      if (row.source === "daily") item.dailyCount += 1;
      if (row.source === "weekly") item.weeklyCount += 1;
    });
    return Array.from(map.values()).sort((a, b) => a.brand.localeCompare(b.brand, "zh-CN"));
  }

  function headerList(key, fallback) {
    const values = String(t(key) || "")
      .split("|")
      .map((item) => item.trim());
    return fallback.map((label, index) => values[index] ?? label);
  }

  function sortIndicator(tableName, field) {
    const current = tableSort[tableName];
    if (!current || current.field !== field) return "";
    return current.direction === "asc" ? " ↑" : " ↓";
  }

  function sortableHeader(tableName, field, label) {
    if (!field) return `<th>${escapeHtml(label)}</th>`;
    return `
      <th>
        <button class="sort-button" data-sort-table="${tableName}" data-sort-field="${escapeAttr(field)}">
          ${escapeHtml(label)}<span>${sortIndicator(tableName, field)}</span>
        </button>
      </th>
    `;
  }

  function rowSortValue(row, field) {
    switch (field) {
      case "date":
        return parseDate(row.date).getTime();
      case "visitRate":
        return pct(row.prevVisitUv, row.visitUv);
      case "dealsRate":
        return pct(row.prevDeals, row.deals);
      case "newOrdersRate":
        return pct(row.prevNewOrders, row.newOrders);
      case "weekVisitRate":
        return pct(row.week1VisitUv, row.week2VisitUv);
      case "weekDealsRate":
        return pct(row.week1Deals, row.week2Deals);
      case "weekNewOrdersRate":
        return pct(row.week1NewOrders, row.week2NewOrders);
      case "gameZone":
        return gameZoneLabel(row.gameZone);
      default:
        return row[field];
    }
  }

  function sortedRows(rows, tableName) {
    const current = tableSort[tableName];
    if (current?.field === "manual") return rows;
    if (!current || !current.field) return rows;
    const direction = current.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = rowSortValue(a, current.field);
      const bv = rowSortValue(b, current.field);
      const aMissing = av === null || av === undefined || Number.isNaN(av);
      const bMissing = bv === null || bv === undefined || Number.isNaN(bv);
      if (aMissing && bMissing) return 0;
      if (aMissing) return 1;
      if (bMissing) return -1;
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * direction;
      return String(av).localeCompare(String(bv), "zh-CN") * direction;
    });
  }

  function populateControls() {
    els.metricSelect.innerHTML = Object.keys(baseMetricDefs)
      .map((key) => optionHtml(key, metricLabel(key), filters.metric))
      .join("");

    const latest = latestDate();
    const latestLabel = labelForDate(latest);
    els.dateSelect.innerHTML =
      optionHtml("latest", `${t("latestDatePrefix")}（${latestLabel || t("noDate")}）`, filters.date) +
      optionHtml("all", t("allDates"), filters.date) +
      yearDateOptions().map((item) => optionHtml(item.value, item.label, filters.date)).join("");

    const latestWeek = weekRangeStartIso(latestDate());
    const latestWeekLabel = dateRangeInfo(latestWeek).label;
    els.weekDateSelect.innerHTML =
      optionHtml("all", t("allWeekDates"), filters.weekDate) +
      optionHtml("latest", `${t("latestWeekPrefix")}（${latestWeekLabel}）`, filters.weekDate) +
      yearWeekRangeOptions().map((item) => optionHtml(item.value, item.label, filters.weekDate)).join("");

    const sourceSelect = document.getElementById("copySourceDateSelect");
    if (sourceSelect) {
      copySourceDate = copySourceDate || latestDate();
      sourceSelect.title = t("copySourceDateLabel");
      sourceSelect.innerHTML = yearDateOptions()
        .map((item) => optionHtml(item.value, item.label, copySourceDate))
        .join("");
    }

    const weeklySourceSelect = document.getElementById("copyWeeklySourceDateSelect");
    if (weeklySourceSelect) {
      copyWeeklySourceDate = copyWeeklySourceDate || weekRangeStartIso(latestDate());
      weeklySourceSelect.title = t("copySourceWeeklyDateLabel");
      weeklySourceSelect.innerHTML = yearWeekRangeOptions()
        .map((item) => optionHtml(item.value, item.label, copyWeeklySourceDate))
        .join("");
    }

    const owners = unique([...data.daily.map((row) => row.owner), ...data.weekly.map((row) => row.owner)]);
    els.ownerSelect.innerHTML =
      optionHtml("all", t("allOwners"), filters.owner) +
      owners.map((owner) => optionHtml(owner, owner, filters.owner)).join("");

    els.statusSelect.innerHTML =
      optionHtml("all", t("allStatuses"), filters.status) +
      statusOptions().map((status) => optionHtml(status, status, filters.status)).join("");
  }

  function matchesCommon(row) {
    const query = filters.query.trim().toLowerCase();
    if (filters.owner !== "all" && row.owner !== filters.owner) return false;
    if (filters.status !== "all" && row.status !== filters.status) return false;
    if (query && !String(row.brand || "").toLowerCase().includes(query)) return false;
    return true;
  }

  function filteredDaily(allDates = false) {
    const activeDate = activeDateValue();
    return data.daily.filter((row) => {
      if (!matchesCommon(row)) return false;
      if (!allDates && activeDate !== "all" && row.date !== activeDate) return false;
      return true;
    });
  }

  function filteredWeekly() {
    const range = activeWeekRange();
    return data.weekly.filter((row) => {
      if (!matchesCommon(row)) return false;
      if (!range) return true;
      return row.sourceDate === range.startIso && row.sourceEndDate === range.endIso;
    });
  }

  function sumRows(rows, field) {
    if (!field) return null;
    return rows.reduce((sum, row) => sum + safe(row[field]), 0);
  }

  function groupBy(rows, key) {
    const map = new Map();
    rows.forEach((row) => {
      const group = row[key] || t("noOwner");
      if (!map.has(group)) map.set(group, []);
      map.get(group).push(row);
    });
    return map;
  }

  function hashString(value) {
    let hash = 0;
    String(value || "").split("").forEach((char) => {
      hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    });
    return hash.toString(36);
  }

  function weeklyKey(sourceDate, sourceEndDate, owner, brand) {
    return [sourceDate || "", sourceEndDate || "", owner || t("noOwner"), brand || ""].join("::");
  }

  function weeklyRowKey(row) {
    return weeklyKey(row.sourceDate, row.sourceEndDate, row.owner, row.brand);
  }

  function latestRowByDate(rows) {
    return [...rows].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))[0] || rows[0] || {};
  }

  function buildWeeklyRowsFromDaily() {
    const groups = new Map();
    data.daily.forEach((row) => {
      if (!row.date || !row.brand) return;
      const range = dateRangeInfo(weekRangeStartIso(row.date));
      const owner = row.owner || t("noOwner");
      const key = weeklyKey(range.startIso, range.endIso, owner, row.brand);
      if (!groups.has(key)) {
        groups.set(key, {
          range,
          owner,
          brand: row.brand,
          rows: [],
        });
      }
      groups.get(key).rows.push(row);
    });

    return Array.from(groups.values()).map((group) => {
      const first = group.rows[0] || {};
      const latest = latestRowByDate(group.rows);
      const businessType = group.rows.some(isRentRow) ? "rent" : inferBusinessType(first);
      const brandCategory = group.rows.some((row) => inferBrandCategory(row) === "L类") ? "L类" : inferBrandCategory(first);
      return {
        id: `w-auto-${group.range.startIso}-${hashString(`${group.owner}|${group.brand}`)}`,
        autoWeekly: true,
        brand: group.brand,
        brandCategory,
        businessType,
        gameZone: mergeGameZones(...group.rows.map((row) => row.gameZone)),
        owner: group.owner,
        ownerRaw: latest.ownerRaw || group.owner,
        status: latest.status || first.status || defaultStatusOptions[0],
        category: businessType === "rent" ? first.category || "租 号" : first.category || "",
        sourceDate: group.range.startIso,
        sourceEndDate: group.range.endIso,
        sourceDateLabel: group.range.label,
        week1VisitUv: sumRows(group.rows, "prevVisitUv"),
        week2VisitUv: sumRows(group.rows, "visitUv"),
        week1Deals: sumRows(group.rows, "prevDeals"),
        week2Deals: sumRows(group.rows, "deals"),
        week1NewOrders: sumRows(group.rows, "prevNewOrders"),
        week2NewOrders: sumRows(group.rows, "newOrders"),
      };
    });
  }

  function syncWeeklyFromDaily(showMessage = false) {
    const generated = buildWeeklyRowsFromDaily();
    const generatedKeys = new Set(generated.map(weeklyRowKey));
    const existingByKey = new Map();
    data.weekly.forEach((row) => {
      const key = weeklyRowKey(row);
      if (!existingByKey.has(key)) existingByKey.set(key, row);
    });

    const syncedRows = generated.map((row) => {
      const existing = existingByKey.get(weeklyRowKey(row));
      return {
        ...(existing || {}),
        ...row,
        id: existing?.id || row.id,
        autoWeekly: true,
      };
    });
    const manualRows = data.weekly.filter((row) => !generatedKeys.has(weeklyRowKey(row)) && !row.autoWeekly);
    data.weekly = [...syncedRows, ...manualRows];
    selectedWeeklyIds.forEach((id) => {
      if (!data.weekly.some((row) => row.id === id)) selectedWeeklyIds.delete(id);
    });
    data.meta.weeklyAutoGeneratedAt = new Date().toISOString();
    if (showMessage) showToast(`${t("autoWeeklyToast")} · ${syncedRows.length} ${t("rowUnit")}`);
    return syncedRows.length;
  }

  function analysisDailyRows(rows = filteredDaily()) {
    return rows.filter((row) => !isRentRow(row));
  }

  function analysisWeeklyRows(rows = filteredWeekly()) {
    return rows.filter((row) => !isRentRow(row));
  }

  function setButton(button, text, title = text) {
    if (!button) return;
    button.textContent = text;
    button.title = title;
  }

  function setLabelText(label, value) {
    if (!label) return;
    const firstText = Array.from(label.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
    if (firstText) firstText.nodeValue = `${value} `;
  }

  function renderStaticText() {
    const title = t("title");
    document.title = title;
    document.querySelector("h1").textContent = title;
    document.querySelector(".eyebrow").textContent = t("eyebrow");

    setButton(document.getElementById("saveBtn"), t("saveButton"));
    setButton(document.getElementById("exportBtn"), t("exportButton"));
    setButton(document.getElementById("importBtn"), t("importButton"));
    setButton(document.getElementById("resetBtn"), t("resetButton"));
    setButton(document.getElementById("cloudSyncBtn"), t("syncButton"));
    setButton(document.getElementById("dataEditBtn"), t("dataEditButton"));
    setButton(document.getElementById("brandManageBtn"), t("brandManageButton"));
    setButton(document.getElementById("copyBtn"), t("copyButton"));
    setDailyDeleteButtonText();
    setButton(document.getElementById("addDailyBtn"), t("addDaily"));
    setButton(document.getElementById("confirmDailyDateBtn"), t("confirmDailyDateButton"));
    setButton(document.getElementById("copySelectedDateBtn"), t("copySelectedDateDaily"));
    setWeeklyDeleteButtonText();
    setButton(document.getElementById("addWeeklyBtn"), t("addWeekly"));
    setButton(document.getElementById("autoWeeklyBtn"), t("autoWeeklyButton"));
    setButton(document.getElementById("confirmWeeklyDateBtn"), t("confirmWeeklyDateButton"));
    setButton(document.getElementById("copySelectedWeeklyDateBtn"), t("copySelectedDateWeekly"));
    const copyWeeklySourceSelect = document.getElementById("copyWeeklySourceDateSelect");
    if (copyWeeklySourceSelect) copyWeeklySourceSelect.title = t("copySourceWeeklyDateLabel");

    const filterLabels = document.querySelectorAll(".filters label");
    [t("filterMetric"), t("filterDate"), t("filterWeekDate"), t("filterOwner"), t("filterStatus"), t("filterBrand")].forEach(
      (value, index) => setLabelText(filterLabels[index], value),
    );
    els.searchInput.placeholder = t("searchPlaceholder");

    document.querySelector("#dailyTrendChart").closest(".panel").querySelector("h2").textContent = t("dailyTrendTitle");
    document.querySelector("#ownerRankList").closest(".panel").querySelector("h2").textContent =
      t("ownerNewOrderRankTitle");
    document.querySelector("#weeklyOwnerChart").closest(".panel").querySelector("h2").textContent =
      t("weeklyOwnerTitle");
    document.querySelector("#moverList").closest(".panel").querySelector("h2").textContent = t("moverTitle");
    document.querySelector("#rentStats").closest(".panel").querySelector("h2").textContent = t("rentPanelTitle");
    document.querySelector('[data-target="dailySection"]').textContent = t("dailyTab");
    document.querySelector('[data-target="weeklySection"]').textContent = t("weeklyTab");
    document.querySelector("#dailySection h2").textContent = t("dailySectionTitle");
    document.querySelector("#weeklySection h2").textContent = t("weeklySectionTitle");
    renderCloudControls();
  }

  function renderSourceLine() {
    const meta = initialPayload.meta || {};
    const sourceFiles = (meta.sourceFiles || []).map((file) => `<span>${escapeHtml(file)}</span>`).join("");
    els.sourceLine.innerHTML = `${sourceFiles}${cloudStatusHtml()}<span>${t("sourceDaily")} ${data.daily.length} ${t("rowUnit")}</span><span>${t("sourceWeekly")} ${data.weekly.length} ${t("rowUnit")}</span>`;
  }

  function renderBrandManagePanel() {
    const panel = document.getElementById("brandManagePanel");
    if (!panel) return;
    brandManageOwner = activeBrandManageOwner();
    const ownerSelect = document.getElementById("brandManageOwnerSelect");
    const brandInput = document.getElementById("brandManageNewBrandInput");
    const categorySelect = document.getElementById("brandManageCategorySelect");
    const gameZoneSelect = document.getElementById("brandManageGameZoneSelect");
    const businessTypeSelect = document.getElementById("brandManageBusinessTypeSelect");
    const statusSelect = document.getElementById("brandManageStatusSelect");
    const list = document.getElementById("brandManageList");

    panel.querySelector("h2").textContent = t("brandManageTitle");
    panel.querySelector(".brand-manage-hint").textContent = t("brandManageHint");
    panel.querySelector('[data-brand-manage-label="owner"]').textContent = t("brandManageOwnerLabel");
    panel.querySelector('[data-brand-manage-label="brand"]').textContent = t("brandManageNewBrandLabel");
    panel.querySelector('[data-brand-manage-label="category"]').textContent = t("brandManageCategoryLabel");
    panel.querySelector('[data-brand-manage-label="gameZone"]').textContent = t("brandManageGameZoneLabel");
    panel.querySelector('[data-brand-manage-label="businessType"]').textContent = t("brandManageBusinessTypeLabel");
    panel.querySelector('[data-brand-manage-label="status"]').textContent = t("brandManageStatusLabel");
    setButton(document.getElementById("brandManageAddBtn"), t("brandManageAddButton"));

    ownerSelect.innerHTML = ownerOptions().map((owner) => optionHtml(owner, owner, brandManageOwner)).join("");
    if (brandInput) brandInput.placeholder = t("brandManageBrandPlaceholder");
    if (categorySelect) {
      const value = categorySelect.value || "默认";
      categorySelect.innerHTML = brandCategoryOptions.map((item) => optionHtml(item, item, value)).join("");
    }
    if (gameZoneSelect) {
      gameZoneSelect.innerHTML = gameZoneMultiSelect(gameZoneOptions[0], "data-brand-new-game-zone-option");
    }
    if (businessTypeSelect) {
      const value = businessTypeSelect.value || "standard";
      businessTypeSelect.innerHTML = businessTypeSelectOptions(value).map((item) => optionHtml(item.value, item.label, value)).join("");
    }
    if (statusSelect) {
      const value = statusSelect.value || defaultStatusOptions[0];
      statusSelect.innerHTML = statusOptions().map((item) => optionHtml(item, item, value)).join("");
    }

    const brands = ownerBrands(brandManageOwner);
    if (!brands.length) {
      list.innerHTML = `<div class="brand-manage-empty">${escapeHtml(t("brandManageNoBrands"))}</div>`;
      return;
    }

    const renderBrandCard = (item) => `
          <div class="brand-manage-row">
            <div class="brand-manage-row-main">
              <input class="brand-manage-name-input" type="text" value="${escapeAttr(item.brand)}" data-brand-rename data-owner="${escapeAttr(brandManageOwner)}" data-brand="${escapeAttr(item.brand)}" />
              <div class="brand-manage-meta-row">
                <select class="inline-select brand-manage-business-select" data-brand-business-edit data-owner="${escapeAttr(brandManageOwner)}" data-brand="${escapeAttr(item.brand)}">
                  ${businessTypeSelectOptions(item.businessType).map((option) => optionHtml(option.value, option.label, item.businessType)).join("")}
                </select>
                <select class="inline-select brand-manage-category-select" data-brand-category-edit data-owner="${escapeAttr(brandManageOwner)}" data-brand="${escapeAttr(item.brand)}">
                  ${brandCategoryOptions.map((category) => optionHtml(category, category, item.brandCategory || "默认")).join("")}
                </select>
                ${gameZoneMultiSelect(item.gameZone, `data-brand-game-zone-edit data-owner="${escapeAttr(brandManageOwner)}" data-brand="${escapeAttr(item.brand)}"`)}
                <small>${escapeHtml(item.status || "")} · 每日 ${item.dailyCount} · 每周 ${item.weeklyCount}</small>
              </div>
            </div>
            <button class="chip-delete-button" type="button" data-brand-delete data-owner="${escapeAttr(brandManageOwner)}" data-brand="${escapeAttr(item.brand)}">${escapeHtml(t("brandManageDeleteButton"))}</button>
          </div>
        `;
    const standardBrands = brands.filter((item) => item.businessType !== "rent");
    const rentBrands = brands.filter((item) => item.businessType === "rent");
    list.innerHTML = [
      standardBrands.length
        ? `<div class="brand-manage-group-title">${escapeHtml(t("businessStandard"))}</div>${standardBrands.map(renderBrandCard).join("")}`
        : "",
      rentBrands.length
        ? `<div class="brand-manage-group-title">${escapeHtml(t("businessRent"))}</div>${rentBrands.map(renderBrandCard).join("")}`
        : "",
    ].join("");
  }

  function renderKpis() {
    const metric = baseMetricDefs[filters.metric];
    const dailyRows = analysisDailyRows(filteredDaily());
    const weeklyRows = analysisWeeklyRows(filteredWeekly());
    const dailyCurrent = sumRows(dailyRows, metric.dailyCurrent);
    const dailyPrev = sumRows(dailyRows, metric.dailyPrev);
    const weeklyCurrent = sumRows(weeklyRows, metric.weeklyCurrent);
    const weeklyPrev = sumRows(weeklyRows, metric.weeklyPrev);
    const dailyRate = pct(dailyPrev, dailyCurrent);
    const weeklyRate = metric.weeklyCurrent ? pct(weeklyPrev, weeklyCurrent) : null;
    const activeBrands = new Set(dailyRows.filter((row) => safe(row[metric.dailyCurrent]) > 0).map((row) => row.brand));
    const label = metricLabel(filters.metric);
    const newOrderMetric = baseMetricDefs.newOrders;
    const newOrderDailyCurrent = sumRows(dailyRows, newOrderMetric.dailyCurrent);
    const newOrderDailyPrev = sumRows(dailyRows, newOrderMetric.dailyPrev);
    const newOrderWeeklyCurrent = sumRows(weeklyRows, newOrderMetric.weeklyCurrent);
    const newOrderWeeklyPrev = sumRows(weeklyRows, newOrderMetric.weeklyPrev);
    const newOrderDailyRate = pct(newOrderDailyPrev, newOrderDailyCurrent);
    const newOrderWeeklyRate = pct(newOrderWeeklyPrev, newOrderWeeklyCurrent);
    const newOrderBrands = new Set(dailyRows.filter((row) => safe(row[newOrderMetric.dailyCurrent]) > 0).map((row) => row.brand));
    const newOrderLabel = metricLabel("newOrders");
    const currentWeekRange = activeWeekRange();
    const weeklyCurrentLabel = currentWeekRange ? currentWeekRange.label : t("allWeekDates");
    const weeklyPreviousLabel = currentWeekRange
      ? `对比 ${dateRangeInfo(shiftDateIso(currentWeekRange.startIso, -7)).label}`
      : t("weeklyPreviousLabel");

    const cards = [
      {
        title: t("kpiDailyTotal"),
        value: fmtK(dailyCurrent),
        sub: `${label} · ${labelForDate(activeDateValue())}`,
      },
      {
        title: t("kpiDailyRate"),
        value: fmtPct(dailyRate),
        sub: `${t("weeklyPreviousLabel").replace("6月1日-6月7日", dailyRows[0]?.compareLabel || t("sameDayCompare"))}`,
        className: pctClass(dailyRate),
      },
      {
        title: t("kpiWeeklyTotal"),
        value: metric.weeklyCurrent ? fmtK(weeklyCurrent) : t("emptyValue"),
        sub: metric.weeklyCurrent ? weeklyCurrentLabel : t("noWeeklyMetric"),
      },
      {
        title: t("kpiWeeklyRate"),
        value: fmtPct(weeklyRate),
        sub: weeklyPreviousLabel,
        className: pctClass(weeklyRate),
      },
      {
        title: t("kpiActiveBrands"),
        value: activeBrands.size.toLocaleString("zh-CN"),
        sub: `${t("currentFilter")} · ${dailyRows.length} ${t("rowUnit")}`,
      },
    ];

    const newOrderCards = [
      {
        title: t("newOrderKpiDailyTotal"),
        value: fmtK(newOrderDailyCurrent),
        sub: `${newOrderLabel} · ${labelForDate(activeDateValue())}`,
      },
      {
        title: t("newOrderKpiDailyRate"),
        value: fmtPct(newOrderDailyRate),
        sub: `对比 ${dailyRows[0]?.compareLabel || t("sameDayCompare")}`,
        className: pctClass(newOrderDailyRate),
      },
      {
        title: t("newOrderKpiWeeklyTotal"),
        value: fmtK(newOrderWeeklyCurrent),
        sub: weeklyCurrentLabel,
      },
      {
        title: t("newOrderKpiWeeklyRate"),
        value: fmtPct(newOrderWeeklyRate),
        sub: weeklyPreviousLabel,
        className: pctClass(newOrderWeeklyRate),
      },
      {
        title: t("newOrderKpiActiveBrands"),
        value: newOrderBrands.size.toLocaleString("zh-CN"),
        sub: `${t("currentFilter")} · ${dailyRows.length} ${t("rowUnit")}`,
      },
    ];

    els.kpiGrid.innerHTML = [cards, newOrderCards]
      .map(
        (row, rowIndex) =>
          row
            .map(
              (card) => `
                <article class="kpi-card${rowIndex === 1 ? " kpi-card-secondary" : ""}">
                  <span>${escapeHtml(card.title)}</span>
                  <strong class="${card.className || ""}">${escapeHtml(card.value)}</strong>
                  <span>${escapeHtml(card.sub)}</span>
                </article>
              `,
            )
            .join(""),
      )
      .join("");
  }

  function labelForDate(dateValue) {
    if (dateValue === "all") return t("allDates");
    const info = dateInfo(dateValue);
    return info.label;
  }

  function renderDailyBrandNewOrderRanking() {
    const rows = analysisDailyRows(filteredDaily());
    const grouped = Array.from(groupBy(rows, "brand").entries())
      .map(([brand, group]) => {
        const current = sumRows(group, "newOrders");
        const previous = sumRows(group, "prevNewOrders");
        return {
          brand,
          current,
          previous,
          rate: pct(previous, current),
          owners: unique(group.map((row) => row.owner)).join("、"),
          categories: unique(group.map((row) => row.brandCategory || "默认")).join("、"),
        };
      })
      .sort((a, b) => b.current - a.current)
      .slice(0, 10);

    els.dailyChartMeta.textContent = `${labelForDate(activeDateValue())} · Top ${grouped.length}`;
    if (!grouped.length) {
      els.dailyTrendChart.innerHTML = `<div class="empty">${escapeHtml(t("noDailyData"))}</div>`;
      return;
    }

    const max = Math.max(1, ...grouped.map((row) => row.current));
    els.dailyTrendChart.innerHTML = `
      <div class="rank-list brand-rank-list">
        ${grouped
          .map(
            (row, index) => `
              <div class="rank-row">
                <div class="rank-index">${index + 1}</div>
                <div class="rank-main">
                  <div class="rank-line">
                    <b>${escapeHtml(row.brand)}</b>
                    <strong>${fmt(row.current)}</strong>
                  </div>
                  <div class="rank-bar"><span style="width: ${(row.current / max) * 100}%"></span></div>
                  <small>${escapeHtml(row.owners || t("noOwner"))} · ${escapeHtml(row.categories)} · ${fmt(row.previous)} → ${fmt(row.current)} · <em class="${pctClass(row.rate)}">${fmtPct(row.rate)}</em></small>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function renderOwnerNewOrderRanking() {
    const rows = analysisDailyRows(filteredDaily());
    const grouped = Array.from(groupBy(rows, "owner").entries())
      .map(([owner, group]) => {
        const current = sumRows(group, "newOrders");
        const previous = sumRows(group, "prevNewOrders");
        return {
          owner,
          current,
          previous,
          rate: pct(previous, current),
          brands: new Set(group.map((row) => row.brand)).size,
        };
      })
      .sort((a, b) => b.current - a.current);

    els.ownerRankMeta.textContent = `${labelForDate(activeDateValue())} · ${grouped.length} 人`;
    if (!grouped.length) {
      els.ownerRankList.innerHTML = `<div class="empty">${escapeHtml(t("noDailyData"))}</div>`;
      return;
    }

    const max = Math.max(1, ...grouped.map((row) => row.current));
    els.ownerRankList.innerHTML = grouped
      .map(
        (row, index) => `
          <div class="rank-row">
            <div class="rank-index">${index + 1}</div>
            <div class="rank-main">
              <div class="rank-line">
                <b>${escapeHtml(row.owner)}</b>
                <strong>${fmt(row.current)}</strong>
              </div>
              <div class="rank-bar"><span style="width: ${(row.current / max) * 100}%"></span></div>
              <small>${row.brands} 个品牌 · ${fmt(row.previous)} → ${fmt(row.current)} · <em class="${pctClass(row.rate)}">${fmtPct(row.rate)}</em></small>
            </div>
          </div>
        `,
      )
      .join("");
  }

  function renderWeeklyOwnerChart() {
    const metric = baseMetricDefs[filters.metric];
    if (!metric.weeklyCurrent) {
      els.weeklyChartMeta.textContent = t("noWeeklyMetric");
      els.weeklyOwnerChart.innerHTML = `<div class="empty">${escapeHtml(t("noWeeklyMetric"))}</div>`;
      return;
    }

    const rows = analysisWeeklyRows(filteredWeekly());
    const grouped = Array.from(groupBy(rows, "owner").entries())
      .map(([owner, group]) => ({
        label: owner,
        current: sumRows(group, metric.weeklyCurrent),
        previous: sumRows(group, metric.weeklyPrev),
      }))
      .sort((a, b) => b.current - a.current);

    els.weeklyChartMeta.textContent = `${metricLabel(filters.metric)} · ${grouped.length} 人`;
    drawBarChart(els.weeklyOwnerChart, grouped);
  }

  function renderMovers() {
    const metric = baseMetricDefs[filters.metric];
    const dailyRows = analysisDailyRows(filteredDaily());
    const source = dailyRows.map((row) => {
      const rate = pct(row[metric.dailyPrev], row[metric.dailyCurrent]);
      return {
        brand: row.brand,
        owner: row.owner,
        current: safe(row[metric.dailyCurrent]),
        previous: safe(row[metric.dailyPrev]),
        rate,
      };
    });

    const valid = source.filter((item) => item.rate !== null);
    const risers = valid
      .filter((item) => item.rate === Infinity || item.rate > 0)
      .sort((a, b) => (b.rate === Infinity ? 999 : b.rate) - (a.rate === Infinity ? 999 : a.rate))
      .slice(0, 4);
    const fallers = valid
      .filter((item) => item.rate < 0)
      .sort((a, b) => a.rate - b.rate)
      .slice(0, 4);

    els.moverMeta.textContent = `${metricLabel(filters.metric)} · ${valid.length} 个品牌`;
    const rows = [...risers, ...fallers];
    if (!rows.length) {
      els.moverList.innerHTML = `<div class="empty">${escapeHtml(t("noMovers"))}</div>`;
      return;
    }
    els.moverList.innerHTML = rows
      .map(
        (item) => `
          <div class="mover-row">
            <div>
              <b>${escapeHtml(item.brand)}</b>
              <small>${escapeHtml(item.owner)} · ${fmt(item.previous)} → ${fmt(item.current)}</small>
            </div>
            <strong class="${pctClass(item.rate)}">${fmtPct(item.rate)}</strong>
          </div>
        `,
      )
      .join("");
  }

  function renderRentPanel() {
    const rows = filteredDaily().filter(isRentRow);
    const current = sumRows(rows, "visitUv");
    const previous = sumRows(rows, "prevVisitUv");
    const rate = pct(previous, current);
    const brandCount = new Set(rows.map((row) => `${row.owner || ""}::${row.brand || ""}`)).size;
    const ownerCount = new Set(rows.map((row) => row.owner || t("noOwner"))).size;
    const grouped = Array.from(groupBy(rows, "brand").entries())
      .map(([brand, group]) => {
        const groupCurrent = sumRows(group, "visitUv");
        const groupPrevious = sumRows(group, "prevVisitUv");
        return {
          brand,
          current: groupCurrent,
          previous: groupPrevious,
          rate: pct(groupPrevious, groupCurrent),
          owners: unique(group.map((row) => row.owner || t("noOwner"))).join("、"),
        };
      })
      .sort((a, b) => b.current - a.current)
      .slice(0, 6);

    els.rentMeta.textContent = `${labelForDate(activeDateValue())} · ${brandCount} ${t("rentBrandCountTitle")}`;
    if (!rows.length) {
      els.rentStats.innerHTML = `<div class="empty">${escapeHtml(t("noRentData"))}</div>`;
      return;
    }

    const max = Math.max(1, ...grouped.map((row) => row.current));
    els.rentStats.innerHTML = `
      <div class="rent-kpis">
        <article class="rent-kpi">
          <span>${escapeHtml(t("rentVisitUvTitle"))}</span>
          <strong>${escapeHtml(fmtK(current))}</strong>
          <small>${fmtK(previous)} → ${fmtK(current)}</small>
        </article>
        <article class="rent-kpi">
          <span>${escapeHtml(t("rentUvRateTitle"))}</span>
          <strong class="${pctClass(rate)}">${escapeHtml(fmtPct(rate))}</strong>
          <small>${escapeHtml(labelForDate(activeDateValue()))}</small>
        </article>
        <article class="rent-kpi">
          <span>${escapeHtml(t("rentBrandCountTitle"))}</span>
          <strong>${brandCount.toLocaleString("zh-CN")}</strong>
          <small>${rows.length} ${escapeHtml(t("rowUnit"))}</small>
        </article>
        <article class="rent-kpi">
          <span>${escapeHtml(t("rentOwnerCountTitle"))}</span>
          <strong>${ownerCount.toLocaleString("zh-CN")}</strong>
          <small>${escapeHtml(t("currentFilter"))}</small>
        </article>
      </div>
      <div class="rent-rank">
        <h3>${escapeHtml(t("rentRankTitle"))}</h3>
        ${grouped
          .map(
            (row, index) => `
              <div class="rent-rank-row">
                <span>${index + 1}</span>
                <b>${escapeHtml(row.brand)}</b>
                <small>${escapeHtml(row.owners || t("noOwner"))}</small>
                <div class="rent-rank-bar"><i style="width: ${(row.current / max) * 100}%"></i></div>
                <strong>${fmt(row.current)}</strong>
                <em class="${pctClass(row.rate)}">${fmtPct(row.rate)}</em>
              </div>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function drawLineChart(target, rows, labels) {
    if (!rows.length) {
      target.innerHTML = `<div class="empty">${escapeHtml(t("noDailyData"))}</div>`;
      return;
    }
    const width = 760;
    const height = 300;
    const pad = { top: 20, right: 28, bottom: 52, left: 62 };
    const values = rows.flatMap((row) => [row.current, row.previous]).map(safe);
    const max = Math.max(10, ...values) * 1.12;
    const x = (idx) =>
      pad.left + (rows.length === 1 ? 0 : (idx / (rows.length - 1)) * (width - pad.left - pad.right));
    const y = (value) => height - pad.bottom - (safe(value) / max) * (height - pad.top - pad.bottom);
    const currentPoints = rows.map((row, idx) => `${x(idx)},${y(row.current)}`).join(" ");
    const previousPoints = rows.map((row, idx) => `${x(idx)},${y(row.previous)}`).join(" ");
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(max * ratio));

    target.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="每日趋势折线图">
        <g class="axis">
          ${ticks
            .map((tick) => {
              const ty = y(tick);
              return `<line x1="${pad.left}" x2="${width - pad.right}" y1="${ty}" y2="${ty}" stroke="${cssVar("--chart-grid")}"/><text x="10" y="${ty + 4}">${fmtK(tick)}</text>`;
            })
            .join("")}
          ${rows
            .map((row, idx) => {
              const tx = x(idx);
              return `<text x="${tx}" y="${height - 18}" text-anchor="middle">${escapeHtml(row.label.replace("月", "/").replace("日", ""))}</text>`;
            })
            .join("")}
        </g>
        <polyline points="${previousPoints}" fill="none" stroke="${cssVar("--amber")}" stroke-width="3" stroke-dasharray="6 5"/>
        <polyline points="${currentPoints}" fill="none" stroke="${cssVar("--teal")}" stroke-width="4"/>
        ${rows
          .map(
            (row, idx) =>
              `<circle cx="${x(idx)}" cy="${y(row.current)}" r="4" fill="${cssVar("--teal")}"><title>${escapeHtml(row.label)} ${fmt(row.current)}</title></circle>`,
          )
          .join("")}
        <g>
          <rect x="${width - 205}" y="12" width="175" height="34" rx="8" fill="${cssVar("--legend-bg")}" stroke="${cssVar("--line")}"/>
          <line x1="${width - 190}" x2="${width - 166}" y1="30" y2="30" stroke="${cssVar("--teal")}" stroke-width="4"/>
          <text x="${width - 158}" y="34" fill="${cssVar("--muted")}">${escapeHtml(labels.currentLabel)}</text>
          <line x1="${width - 95}" x2="${width - 71}" y1="30" y2="30" stroke="${cssVar("--amber")}" stroke-width="3" stroke-dasharray="6 5"/>
          <text x="${width - 64}" y="34" fill="${cssVar("--muted")}">${escapeHtml(labels.previousLabel)}</text>
        </g>
      </svg>
    `;
  }

  function drawBarChart(target, rows) {
    if (!rows.length) {
      target.innerHTML = `<div class="empty">${escapeHtml(t("noWeeklyData"))}</div>`;
      return;
    }
    const max = Math.max(10, ...rows.flatMap((row) => [row.current, row.previous]).map(safe));
    const widthPct = (value) => {
      const current = safe(value);
      return current > 0 ? Math.max(3, (current / max) * 100) : 0;
    };

    target.innerHTML = `
      <div class="comparison-list">
        ${rows
          .map(
            (row) => `
              <div class="comparison-row">
                <div class="comparison-line">
                  <b>${escapeHtml(row.label)}</b>
                  <strong>${fmtK(row.current)}</strong>
                </div>
                <div class="comparison-bars">
                  <span class="comparison-bar previous"><i style="width: ${widthPct(row.previous)}%"></i></span>
                  <span class="comparison-bar current"><i style="width: ${widthPct(row.current)}%"></i></span>
                </div>
                <small>${fmtK(row.previous)} &rarr; ${fmtK(row.current)}</small>
              </div>
            `,
          )
          .join("")}
      </div>
    `;
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function editableCell(table, id, field, value, type = "text", className = "") {
    return `<td class="${className}"><div contenteditable="true" data-table="${table}" data-id="${escapeAttr(id)}" data-field="${field}" data-type="${type}">${escapeHtml(value ?? "")}</div></td>`;
  }

  function gameZoneMultiSelect(value, inputAttrs = "", controlAttrs = "") {
    const selected = normalizeGameZones(value);
    return `
      <details class="multi-select game-zone-multi-select" ${controlAttrs}>
        <summary><span class="multi-select-value">${escapeHtml(gameZoneLabel(selected))}</span></summary>
        <div class="multi-select-menu">
          ${gameZoneOptions
            .map(
              (zone) => `
                <label>
                  <input type="checkbox" value="${escapeAttr(zone)}" ${selected.includes(zone) ? "checked" : ""} ${inputAttrs} />
                  <span>${escapeHtml(zone)}</span>
                </label>
              `,
            )
            .join("")}
        </div>
      </details>
    `;
  }

  function gameZoneCell(table, id, value) {
    return `
      <td class="text-cell game-zone-cell">
        ${gameZoneMultiSelect(value, `data-game-zone-option data-table="${table}" data-id="${escapeAttr(id)}" data-field="gameZone"`)}
      </td>
    `;
  }

  function selectCell(table, id, field, value, options, className = "") {
    return `
      <td class="${className}">
        <select class="inline-select" data-table="${table}" data-id="${escapeAttr(id)}" data-field="${field}">
          ${options.map((item) => optionHtml(item.value, item.label, value)).join("")}
        </select>
      </td>
    `;
  }

  function statusCell(table, id, value) {
    return `
      <td class="text-cell status-cell">
        <select class="inline-select status-select ${statusClass(value)}" data-table="${table}" data-id="${escapeAttr(id)}" data-field="status">
          ${statusOptions().map((status) => optionHtml(status, status, value)).join("")}
        </select>
      </td>
    `;
  }

  function pctCell(previous, current) {
    const value = pct(previous, current);
    return `<td><strong class="${pctClass(value)}">${fmtPct(value)}</strong></td>`;
  }

  function renderDailyTable() {
    const validDailyIds = new Set(data.daily.map((row) => row.id));
    selectedDailyIds.forEach((id) => {
      if (!validDailyIds.has(id)) selectedDailyIds.delete(id);
    });
    const rows = sortedRows(filteredDaily(), "daily");
    const headers = headerList("dailyHeaders", dailyHeaderDefaults);
    const fields = [
      null,
      "date",
      "brand",
      "brandCategory",
      "gameZone",
      "owner",
      "status",
      "prevVisitUv",
      "visitUv",
      "visitRate",
      "prevDeals",
      "deals",
      "dealsRate",
      "prevNewOrders",
      "newOrders",
      "newOrdersRate",
      "note",
      null,
    ];
    els.dailyCount.textContent = `${rows.length} ${t("rowUnit")}`;
    const allVisibleSelected = rows.length > 0 && rows.every((row) => selectedDailyIds.has(row.id));
    els.dailyTable.innerHTML = `
      <thead>
        <tr>${headers
          .map((header, index) =>
            index === 0
              ? `<th class="select-col"><label class="check-label"><input type="checkbox" id="dailySelectAll" ${allVisibleSelected ? "checked" : ""} /><span>${escapeHtml(header)}</span></label></th>`
              : sortableHeader("daily", fields[index], header),
          )
          .join("")}</tr>
      </thead>
      <tbody>
        ${rows.map(renderDailyRow).join("")}
      </tbody>
    `;
    setDailyDeleteButtonText();
  }

  function renderDailyRow(row) {
    return `
      <tr>
        <td class="select-cell">
          <button class="drag-handle" type="button" draggable="true" data-row-drag data-table="daily" data-id="${escapeAttr(row.id)}" title="${escapeAttr(t("rowDragTitle"))}" aria-label="${escapeAttr(t("rowDragTitle"))}"></button>
          <input type="checkbox" class="daily-row-check" data-id="${escapeAttr(row.id)}" ${selectedDailyIds.has(row.id) ? "checked" : ""} />
        </td>
        ${selectCell("daily", row.id, "date", row.date, yearDateOptions(), "text-cell date-cell")}
        ${editableCell("daily", row.id, "brand", row.brand, "text", "text-cell brand-edit")}
        ${selectCell("daily", row.id, "brandCategory", row.brandCategory || "默认", brandCategoryOptions.map((item) => ({ value: item, label: item })), "text-cell brand-category-cell")}
        ${gameZoneCell("daily", row.id, row.gameZone)}
        ${selectCell("daily", row.id, "owner", row.owner, ownerOptions().map((owner) => ({ value: owner, label: owner })), "text-cell owner-cell")}
        ${statusCell("daily", row.id, row.status)}
        ${editableCell("daily", row.id, "prevVisitUv", fmt(row.prevVisitUv), "number")}
        ${editableCell("daily", row.id, "visitUv", fmt(row.visitUv), "number")}
        ${pctCell(row.prevVisitUv, row.visitUv)}
        ${editableCell("daily", row.id, "prevDeals", fmt(row.prevDeals), "number")}
        ${editableCell("daily", row.id, "deals", fmt(row.deals), "number")}
        ${pctCell(row.prevDeals, row.deals)}
        ${editableCell("daily", row.id, "prevNewOrders", fmt(row.prevNewOrders), "number")}
        ${editableCell("daily", row.id, "newOrders", fmt(row.newOrders), "number")}
        ${pctCell(row.prevNewOrders, row.newOrders)}
        ${editableCell("daily", row.id, "note", row.note, "text", "text-cell")}
        <td><button class="row-button" data-delete="daily" data-id="${escapeAttr(row.id)}" title="${escapeAttr(t("deleteTitle"))}">×</button></td>
      </tr>
    `;
  }

  function renderWeeklyTable() {
    const validWeeklyIds = new Set(data.weekly.map((row) => row.id));
    selectedWeeklyIds.forEach((id) => {
      if (!validWeeklyIds.has(id)) selectedWeeklyIds.delete(id);
    });
    const rows = sortedRows(filteredWeekly(), "weekly");
    const headers = headerList("weeklyHeaders", weeklyHeaderDefaults);
    const fields = [
      null,
      "brand",
      "brandCategory",
      "gameZone",
      "owner",
      "status",
      "week1VisitUv",
      "week2VisitUv",
      "weekVisitRate",
      "week1Deals",
      "week2Deals",
      "weekDealsRate",
      "week1NewOrders",
      "week2NewOrders",
      "weekNewOrdersRate",
      "category",
      null,
    ];
    els.weeklyCount.textContent = `${rows.length} ${t("rowUnit")}`;
    const allVisibleSelected = rows.length > 0 && rows.every((row) => selectedWeeklyIds.has(row.id));
    els.weeklyTable.innerHTML = `
      <thead>
        <tr>${headers
          .map((header, index) =>
            index === 0
              ? `<th class="select-col"><label class="check-label"><input type="checkbox" id="weeklySelectAll" ${allVisibleSelected ? "checked" : ""} /><span>${escapeHtml(header)}</span></label></th>`
              : sortableHeader("weekly", fields[index], header),
          )
          .join("")}</tr>
      </thead>
      <tbody>
        ${rows.map(renderWeeklyRow).join("")}
      </tbody>
    `;
    setWeeklyDeleteButtonText();
  }

  function renderWeeklyRow(row) {
    return `
      <tr>
        <td class="select-cell">
          <button class="drag-handle" type="button" draggable="true" data-row-drag data-table="weekly" data-id="${escapeAttr(row.id)}" title="${escapeAttr(t("rowDragTitle"))}" aria-label="${escapeAttr(t("rowDragTitle"))}"></button>
          <input type="checkbox" class="weekly-row-check" data-id="${escapeAttr(row.id)}" ${selectedWeeklyIds.has(row.id) ? "checked" : ""} />
        </td>
        ${editableCell("weekly", row.id, "brand", row.brand, "text", "text-cell brand-edit")}
        ${selectCell("weekly", row.id, "brandCategory", row.brandCategory || "默认", brandCategoryOptions.map((item) => ({ value: item, label: item })), "text-cell brand-category-cell")}
        ${gameZoneCell("weekly", row.id, row.gameZone)}
        ${selectCell("weekly", row.id, "owner", row.owner, ownerOptions().map((owner) => ({ value: owner, label: owner })), "text-cell owner-cell")}
        ${statusCell("weekly", row.id, row.status)}
        ${editableCell("weekly", row.id, "week1VisitUv", fmt(row.week1VisitUv), "number")}
        ${editableCell("weekly", row.id, "week2VisitUv", fmt(row.week2VisitUv), "number")}
        ${pctCell(row.week1VisitUv, row.week2VisitUv)}
        ${editableCell("weekly", row.id, "week1Deals", fmt(row.week1Deals), "number")}
        ${editableCell("weekly", row.id, "week2Deals", fmt(row.week2Deals), "number")}
        ${pctCell(row.week1Deals, row.week2Deals)}
        ${editableCell("weekly", row.id, "week1NewOrders", fmt(row.week1NewOrders), "number")}
        ${editableCell("weekly", row.id, "week2NewOrders", fmt(row.week2NewOrders), "number")}
        ${pctCell(row.week1NewOrders, row.week2NewOrders)}
        ${editableCell("weekly", row.id, "category", row.category, "text", "text-cell")}
        <td><button class="row-button" data-delete="weekly" data-id="${escapeAttr(row.id)}" title="${escapeAttr(t("deleteTitle"))}">×</button></td>
      </tr>
    `;
  }

  function updateCell(target) {
    const tableName = target.dataset.table;
    const id = target.dataset.id;
    const field = target.dataset.field;
    const type = target.dataset.type;
    if (!tableName || !id || !field) return;
    const collection = data[tableName];
    const row = collection.find((item) => item.id === id);
    if (!row) return;
    const raw = target.textContent.trim();
    if (field === "brand") {
      syncBrandNameFromDetail(row, raw);
      return;
    }
    row[field] = type === "number" ? num(raw) : raw;
    persist(false);
    populateControls();
    render();
  }

  function syncBrandNameFromDetail(sourceRow, nextBrand) {
    const oldBrand = String(sourceRow.brand || "").trim();
    const brand = String(nextBrand || "").trim();
    if (!brand) {
      showToast(t("brandManageEmptyToast"));
      render();
      return;
    }
    if (brand === oldBrand) {
      render();
      return;
    }
    const owner = sourceRow.owner || t("noOwner");
    let changed = 0;
    ["daily", "weekly"].forEach((tableName) => {
      data[tableName].forEach((row) => {
        if ((row.owner || t("noOwner")) === owner && String(row.brand || "").trim() === oldBrand) {
          row.brand = brand;
          changed += 1;
        }
      });
    });
    brandManageOwner = owner;
    persist(false);
    populateControls();
    render();
    showToast(`${t("detailBrandSyncedToast")} · ${oldBrand} → ${brand} · ${changed} ${t("rowUnit")}`);
  }

  function parsePasteRows(text) {
    return String(text || "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n")
      .map((line) => {
        const trimmed = line.trimEnd();
        if (trimmed.includes("\t")) return trimmed.split("\t");
        return trimmed.split(/\s{2,}|，|\|/);
      })
      .map((row) => row.map((cell) => String(cell ?? "").trim()))
      .filter((row) => row.some((cell) => cell !== ""));
  }

  function normalizeMetricPasteRows(rows) {
    return rows
      .map((row) => row.filter((cell) => !isRateText(cell)))
      .filter((row, index) => {
        if (!row.length) return false;
        const hasWritableValue = hasNumericValue(row);
        if (index === 0 && !hasWritableValue) return false;
        return hasWritableValue || row.some((cell) => cell === "");
      });
  }

  function visibleTableRowIds(tableName) {
    const table = tableName === "daily" ? els.dailyTable : els.weeklyTable;
    return Array.from(table.querySelectorAll("tbody tr"))
      .map((row) => row.querySelector(`[data-table="${tableName}"][data-id]`)?.dataset.id)
      .filter(Boolean);
  }

  function saveTableSortState(tableName) {
    data.meta.tableSort = {
      ...(data.meta.tableSort || {}),
      [tableName]: tableSort[tableName],
    };
  }

  function clearRowDragMarks(includeDragging = false) {
    const selector = includeDragging ? ".drag-over-before, .drag-over-after, .is-dragging-row" : ".drag-over-before, .drag-over-after";
    document.querySelectorAll(selector).forEach((row) => {
      row.classList.remove("drag-over-before", "drag-over-after", "is-dragging-row");
      delete row.dataset.dropPosition;
    });
  }

  function dragRowId(row, tableName) {
    return row?.querySelector(`[data-row-drag][data-table="${tableName}"]`)?.dataset.id || null;
  }

  function reorderVisibleRows(tableName, draggedId, targetId, position = "before") {
    const visibleIds = visibleTableRowIds(tableName);
    const fromIndex = visibleIds.indexOf(draggedId);
    const targetIndex = visibleIds.indexOf(targetId);
    if (fromIndex < 0 || targetIndex < 0 || draggedId === targetId) return false;

    const reorderedIds = [...visibleIds];
    reorderedIds.splice(fromIndex, 1);
    let insertIndex = reorderedIds.indexOf(targetId);
    if (position === "after") insertIndex += 1;
    reorderedIds.splice(insertIndex, 0, draggedId);

    const visibleSet = new Set(visibleIds);
    const rowsById = new Map(data[tableName].map((row) => [row.id, row]));
    let cursor = 0;
    data[tableName] = data[tableName].map((row) => (visibleSet.has(row.id) ? rowsById.get(reorderedIds[cursor++]) : row));

    tableSort[tableName] = { field: "manual", direction: "asc" };
    saveTableSortState(tableName);
    persist(false);
    render();
    showToast(t("rowDragToast"));
    return true;
  }

  function handleRowDragStart(event) {
    const handle = event.target.closest("[data-row-drag]");
    if (!handle) return;
    rowDragState = {
      tableName: handle.dataset.table,
      id: handle.dataset.id,
    };
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", rowDragState.id);
    handle.closest("tr")?.classList.add("is-dragging-row");
  }

  function handleRowDragOver(event) {
    if (!rowDragState) return;
    const row = event.target.closest("tbody tr");
    const targetId = dragRowId(row, rowDragState.tableName);
    if (!row || !targetId) return;
    if (targetId === rowDragState.id) {
      clearRowDragMarks();
      return;
    }
    event.preventDefault();
    const rect = row.getBoundingClientRect();
    const position = event.clientY > rect.top + rect.height / 2 ? "after" : "before";
    clearRowDragMarks();
    row.classList.add(position === "after" ? "drag-over-after" : "drag-over-before");
    row.dataset.dropPosition = position;
  }

  function handleRowDrop(event) {
    if (!rowDragState) return;
    const row = event.target.closest("tbody tr");
    const targetId = dragRowId(row, rowDragState.tableName);
    if (!row || !targetId) return;
    event.preventDefault();
    const position = row.dataset.dropPosition || "before";
    const completed = reorderVisibleRows(rowDragState.tableName, rowDragState.id, targetId, position);
    rowDragState = null;
    clearRowDragMarks(true);
    if (!completed) render();
  }

  function handleRowDragEnd() {
    rowDragState = null;
    clearRowDragMarks(true);
  }

  function pasteMetricGrid(event) {
    const target = event.target;
    if (!target.matches('[contenteditable][data-table][data-type="number"]')) return;
    const tableName = target.dataset.table;
    const fields = metricPasteFields[tableName];
    if (!fields) return;
    const startFieldIndex = fields.indexOf(target.dataset.field);
    if (startFieldIndex < 0) return;

    const text = event.clipboardData?.getData("text/plain") || "";
    const rows = normalizeMetricPasteRows(parsePasteRows(text));
    const isMultiCell = rows.length > 1 || rows.some((row) => row.length > 1);
    if (!rows.length || !isMultiCell) return;

    event.preventDefault();
    target.dataset.skipFocusoutOnce = "true";
    const rowIds = visibleTableRowIds(tableName);
    const startRowIndex = rowIds.indexOf(target.dataset.id);
    if (startRowIndex < 0) return;

    let changed = 0;
    rows.forEach((sourceRow, rowOffset) => {
      const rowId = rowIds[startRowIndex + rowOffset];
      const row = data[tableName].find((item) => item.id === rowId);
      if (!row) return;
      sourceRow.forEach((cell, columnOffset) => {
        const field = fields[startFieldIndex + columnOffset];
        if (!field || !isNumericText(cell)) return;
        row[field] = num(cell);
        changed += 1;
      });
    });

    if (!changed) {
      showToast(t("metricPasteNoDataToast"));
      return;
    }
    persist(false);
    populateControls();
    render();
    showToast(`${t("metricPasteToast")} · ${changed} 个单元格`);
  }

  function updateSelect(target) {
    const tableName = target.dataset.table;
    const id = target.dataset.id;
    const field = target.dataset.field;
    if (!tableName || !id || !field) return;
    const row = data[tableName].find((item) => item.id === id);
    if (!row) return;
    row[field] = target.value;
    if (field === "date") {
      const info = dateInfo(target.value);
      row.date = info.iso;
      row.dateLabel = info.label;
      row.dateSort = info.sort;
      row.compareLabel = compareLabel(info.iso);
    }
    if (field === "status") {
      data.meta.statusOptions = unique([...statusOptions(), target.value]);
    }
    if (field === "owner") {
      row.ownerRaw = target.value;
    }
    persist(false);
    populateControls();
    render();
  }

  function selectedGameZonesFromControl(control, fallbackInput = null) {
    const checked = Array.from(control?.querySelectorAll('input[type="checkbox"]:checked') || []).map((input) => input.value);
    if (checked.length) return normalizeGameZones(checked);
    if (fallbackInput) {
      fallbackInput.checked = true;
      return [fallbackInput.value];
    }
    const first = control?.querySelector('input[type="checkbox"]');
    if (first) {
      first.checked = true;
      return [first.value];
    }
    return [gameZoneOptions[0]];
  }

  function updateGameZoneSummary(control, value) {
    const label = control?.querySelector(".multi-select-value");
    if (label) label.textContent = gameZoneLabel(value);
  }

  function updateRowGameZones(target) {
    const control = target.closest(".multi-select");
    const tableName = target.dataset.table;
    const id = target.dataset.id;
    const field = target.dataset.field;
    if (!control || !tableName || !id || field !== "gameZone") return;
    const row = data[tableName].find((item) => item.id === id);
    if (!row) return;
    const zones = selectedGameZonesFromControl(control, target);
    row.gameZone = zones;
    updateGameZoneSummary(control, zones);
    persist(false);
  }

  function addDailyRow() {
    const dateValue = activeDateValue() === "all" ? latestDate() : activeDateValue();
    const info = dateInfo(dateValue);
    data.daily.unshift({
      id: `d-new-${Date.now()}`,
      date: info.iso,
      dateLabel: info.label,
      dateSort: info.sort,
      compareLabel: compareLabel(info.iso),
      brand: t("newBrand"),
      brandCategory: "默认",
      gameZone: [gameZoneOptions[0]],
      owner: filters.owner === "all" ? t("noOwner") : filters.owner,
      ownerRaw: filters.owner === "all" ? t("noOwner") : filters.owner,
      status: defaultStatusOptions[0],
      category: "",
      prevVisitUv: 0,
      visitUv: 0,
      prevDeals: 0,
      deals: 0,
      prevNewOrders: 0,
      newOrders: 0,
      note: "",
    });
    persist(false);
    populateControls();
    render();
  }

  function copySelectedDateDailyRows() {
    const sourceIso = copySourceDate || latestDate();
    const activeDate = activeDateValue();
    const targetDate =
      activeDate !== "all" && activeDate !== sourceIso ? activeDate : shiftDateIso(sourceIso, 1);
    const targetIso = targetDate === "all" ? shiftDateIso(sourceIso, 1) : targetDate;
    const targetInfo = dateInfo(targetIso);
    const sourceRows = data.daily.filter((row) => {
      if (row.date !== sourceIso) return false;
      if (filters.owner !== "all" && row.owner !== filters.owner) return false;
      if (filters.status !== "all" && row.status !== filters.status) return false;
      if (filters.query.trim() && !String(row.brand || "").toLowerCase().includes(filters.query.trim().toLowerCase())) {
        return false;
      }
      return true;
    });

    if (!sourceRows.length) {
      showToast(t("noSourceDateDataToast"));
      return;
    }

    const existingKeys = new Set(
      data.daily
        .filter((row) => row.date === targetInfo.iso)
        .map((row) => `${row.brand || ""}::${row.owner || ""}`),
    );
    let skipped = 0;
    const now = Date.now();
    const copies = sourceRows
      .filter((row) => {
        const key = `${row.brand || ""}::${row.owner || ""}`;
        if (existingKeys.has(key)) {
          skipped += 1;
          return false;
        }
        existingKeys.add(key);
        return true;
      })
      .map((row, index) => {
        const copy = {
          ...row,
          id: `d-copy-${now}-${index}`,
          brandCategory: inferBrandCategory(row),
          gameZone: inferGameZone(row),
          date: targetInfo.iso,
          dateLabel: targetInfo.label,
          dateSort: targetInfo.sort,
          compareLabel: compareLabel(targetInfo.iso),
        };
        delete copy.prevConsultUv;
        delete copy.consultUv;
        return copy;
      });

    if (!copies.length) {
      showToast(t("targetAlreadyExistsToast"));
      return;
    }

    data.daily.unshift(...copies);
    filters.date = targetInfo.iso;
    persist(false);
    populateControls();
    render();
    showToast(skipped ? t("copiedSourceDatePartialToast") : `${t("copiedSourceDateToast")} ${copies.length} ${t("rowUnit")}`);
  }

  function confirmDailySourceDate() {
    const sourceIso = copySourceDate || latestDate();
    const sourceInfo = dateInfo(sourceIso);
    copySourceDate = sourceInfo.iso;
    filters.date = sourceInfo.iso;
    populateControls();
    render();
  }

  function copySelectedDateWeeklyRows() {
    const sourceIso = copyWeeklySourceDate || latestDate();
    const sourceRange = dateRangeInfo(sourceIso);
    const sourceRows = data.daily.filter((row) => {
      if (row.date < sourceRange.startIso || row.date > sourceRange.endIso) return false;
      return matchesCommon(row);
    });

    if (!sourceRows.length) {
      showToast(t("noSourceDateDataToast"));
      return;
    }

    const existingKeys = new Set(
      data.weekly
        .filter((row) => row.sourceDate === sourceRange.startIso && row.sourceEndDate === sourceRange.endIso)
        .map((row) => `${row.brand || ""}::${row.owner || ""}`),
    );
    const groupedRows = Array.from(groupBy(sourceRows, "brand").entries()).flatMap(([brand, brandRows]) =>
      Array.from(groupBy(brandRows, "owner").entries()).map(([owner, rows]) => ({ brand, owner, rows })),
    );
    let skipped = 0;
    const now = Date.now();
    const copies = groupedRows
      .filter((group) => {
        const key = `${group.brand || ""}::${group.owner || ""}`;
        if (existingKeys.has(key)) {
          skipped += 1;
          return false;
        }
        existingKeys.add(key);
        return true;
      })
      .map((group, index) => {
        const first = group.rows[0] || {};
        return {
          id: `w-copy-${now}-${index}`,
          brand: group.brand,
          brandCategory: inferBrandCategory(first),
          gameZone: inferGameZone(first),
          owner: group.owner,
          ownerRaw: first.ownerRaw || group.owner,
          status: first.status || defaultStatusOptions[0],
          category: first.category || "",
          sourceDate: sourceRange.startIso,
          sourceEndDate: sourceRange.endIso,
          sourceDateLabel: sourceRange.label,
          week1VisitUv: sumRows(group.rows, "prevVisitUv"),
          week2VisitUv: sumRows(group.rows, "visitUv"),
          week1Deals: sumRows(group.rows, "prevDeals"),
          week2Deals: sumRows(group.rows, "deals"),
          week1NewOrders: sumRows(group.rows, "prevNewOrders"),
          week2NewOrders: sumRows(group.rows, "newOrders"),
        };
      });

    if (!copies.length) {
      showToast(t("targetAlreadyExistsToast"));
      return;
    }

    data.weekly.unshift(...copies);
    filters.weekDate = sourceRange.startIso;
    persist(false);
    populateControls();
    render();
    showToast(skipped ? t("copiedSourceDatePartialToast") : `${t("copiedSourceDateToast")} ${copies.length} ${t("rowUnit")}`);
  }

  function confirmWeeklySourceDate() {
    const sourceIso = copyWeeklySourceDate || weekRangeStartIso(latestDate());
    const sourceRange = dateRangeInfo(sourceIso);
    copyWeeklySourceDate = sourceRange.startIso;
    filters.weekDate = sourceRange.startIso;
    populateControls();
    render();
  }

  function addWeeklyRow() {
    const range = dateRangeInfo(activeWeekRangeValue() === "all" ? weekRangeStartIso(latestDate()) : activeWeekRangeValue());
    data.weekly.unshift({
      id: `w-new-${Date.now()}`,
      brand: t("newBrand"),
      brandCategory: "默认",
      gameZone: [gameZoneOptions[0]],
      owner: filters.owner === "all" ? t("noOwner") : filters.owner,
      ownerRaw: filters.owner === "all" ? t("noOwner") : filters.owner,
      status: defaultStatusOptions[0],
      category: "",
      sourceDate: range.startIso,
      sourceEndDate: range.endIso,
      sourceDateLabel: range.label,
      week1VisitUv: 0,
      week2VisitUv: 0,
      week1Deals: 0,
      week2Deals: 0,
      week1NewOrders: 0,
      week2NewOrders: 0,
    });
    persist(true);
    populateControls();
    render();
  }

  function regenerateWeeklyRows() {
    syncWeeklyFromDaily(true);
    persist(false, { skipWeeklySync: true });
    populateControls();
    render();
  }

  function addManagedBrand() {
    const owner = document.getElementById("brandManageOwnerSelect")?.value || activeBrandManageOwner();
    const brandInput = document.getElementById("brandManageNewBrandInput");
    const brand = String(brandInput?.value || "").trim();
    if (!brand) {
      showToast(t("brandManageEmptyToast"));
      brandInput?.focus();
      return;
    }
    if (ownerBrands(owner).some((item) => item.brand === brand)) {
      showToast(t("brandManageDuplicateToast"));
      return;
    }

    const category = document.getElementById("brandManageCategorySelect")?.value || "默认";
    const gameZone = selectedGameZonesFromControl(document.getElementById("brandManageGameZoneSelect"));
    const businessType = document.getElementById("brandManageBusinessTypeSelect")?.value || "standard";
    const status = document.getElementById("brandManageStatusSelect")?.value || defaultStatusOptions[0];
    const dateValue = activeDateValue() === "all" ? latestDate() : activeDateValue();
    const info = dateInfo(dateValue);
    const range = dateRangeInfo(activeWeekRangeValue() === "all" ? weekRangeStartIso(latestDate()) : activeWeekRangeValue());
    const now = Date.now();

    data.daily.unshift({
      id: `d-brand-${now}`,
      date: info.iso,
      dateLabel: info.label,
      dateSort: info.sort,
      compareLabel: compareLabel(info.iso),
      brand,
      brandCategory: category,
      businessType,
      gameZone,
      owner,
      ownerRaw: owner,
      status,
      category: businessType === "rent" ? "租 号" : "",
      prevVisitUv: 0,
      visitUv: 0,
      prevDeals: 0,
      deals: 0,
      prevNewOrders: 0,
      newOrders: 0,
      note: "",
    });
    data.weekly.unshift({
      id: `w-brand-${now}`,
      brand,
      brandCategory: category,
      businessType,
      gameZone,
      owner,
      ownerRaw: owner,
      status,
      category: businessType === "rent" ? "租 号" : "",
      sourceDate: range.startIso,
      sourceEndDate: range.endIso,
      sourceDateLabel: range.label,
      week1VisitUv: 0,
      week2VisitUv: 0,
      week1Deals: 0,
      week2Deals: 0,
      week1NewOrders: 0,
      week2NewOrders: 0,
    });

    brandManageOwner = owner;
    if (brandInput) brandInput.value = "";
    persist(false);
    populateControls();
    render();
    showToast(`${t("brandManageAddedToast")} · ${brand}`);
  }

  function renameManagedBrand(owner, oldBrand, nextBrand) {
    const brand = String(nextBrand || "").trim();
    if (!brand) {
      showToast(t("brandManageEmptyToast"));
      renderBrandManagePanel();
      return;
    }
    if (brand === oldBrand) {
      renderBrandManagePanel();
      return;
    }
    if (ownerBrands(owner).some((item) => item.brand === brand)) {
      showToast(t("brandManageDuplicateToast"));
      renderBrandManagePanel();
      return;
    }

    let changed = 0;
    ["daily", "weekly"].forEach((tableName) => {
      data[tableName].forEach((row) => {
        if (row.owner === owner && row.brand === oldBrand) {
          row.brand = brand;
          changed += 1;
        }
      });
    });

    brandManageOwner = owner;
    persist(false);
    populateControls();
    render();
    showToast(`${t("brandManageRenamedToast")} · ${oldBrand} → ${brand} · ${changed} ${t("rowUnit")}`);
  }

  function updateManagedBrandCategory(owner, brand, category) {
    let changed = 0;
    ["daily", "weekly"].forEach((tableName) => {
      data[tableName].forEach((row) => {
        if (row.owner === owner && row.brand === brand) {
          row.brandCategory = category;
          changed += 1;
        }
      });
    });

    brandManageOwner = owner;
    persist(false);
    populateControls();
    render();
    showToast(`${t("brandManageCategoryUpdatedToast")} · ${brand} · ${category} · ${changed} ${t("rowUnit")}`);
  }

  function updateManagedBrandGameZone(owner, brand, gameZone, control = null) {
    const zones = normalizeGameZones(gameZone);
    let changed = 0;
    ["daily", "weekly"].forEach((tableName) => {
      data[tableName].forEach((row) => {
        if (row.owner === owner && row.brand === brand) {
          row.gameZone = zones;
          changed += 1;
        }
      });
    });

    brandManageOwner = owner;
    persist(false);
    updateGameZoneSummary(control, zones);
    showToast(`${t("brandManageGameZoneUpdatedToast")} · ${brand} · ${gameZoneLabel(zones)} · ${changed} ${t("rowUnit")}`);
  }

  function updateManagedBrandBusinessType(owner, brand, businessType) {
    const nextType = businessTypeOptions.includes(businessType) ? businessType : "standard";
    let changed = 0;
    ["daily", "weekly"].forEach((tableName) => {
      data[tableName].forEach((row) => {
        if (row.owner === owner && row.brand === brand) {
          row.businessType = nextType;
          if (nextType === "rent" && !String(row.category || "").trim()) row.category = "租 号";
          changed += 1;
        }
      });
    });

    brandManageOwner = owner;
    persist(false);
    populateControls();
    render();
    showToast(`${t("brandManageBusinessUpdatedToast")} · ${brand} · ${businessTypeLabel(nextType)} · ${changed} ${t("rowUnit")}`);
  }

  function deleteManagedBrand(owner, brand) {
    const before = data.daily.length + data.weekly.length;
    data.daily = data.daily.filter((row) => !(row.owner === owner && row.brand === brand));
    data.weekly = data.weekly.filter((row) => !(row.owner === owner && row.brand === brand));
    selectedDailyIds.forEach((id) => {
      if (!data.daily.some((row) => row.id === id)) selectedDailyIds.delete(id);
    });
    selectedWeeklyIds.forEach((id) => {
      if (!data.weekly.some((row) => row.id === id)) selectedWeeklyIds.delete(id);
    });

    brandManageOwner = owner;
    persist(false);
    populateControls();
    render();
    const removed = before - data.daily.length - data.weekly.length;
    showToast(`${t("brandManageDeletedToast")} · ${brand} · ${removed} ${t("rowUnit")}`);
  }

  function deleteRow(tableName, id) {
    data[tableName] = data[tableName].filter((row) => row.id !== id);
    if (tableName === "daily") {
      selectedDailyIds.delete(id);
    }
    if (tableName === "weekly") {
      selectedWeeklyIds.delete(id);
    }
    persist(true);
    populateControls();
    render();
  }

  function setDailyDeleteButtonText() {
    const button = document.getElementById("deleteSelectedDailyBtn");
    if (!button) return;
    const count = selectedDailyIds.size;
    button.textContent = count ? `${t("deleteSelectedDaily")} (${count})` : t("deleteSelectedDaily");
    button.title = count ? `${t("selectedCountText")} ${count} ${t("rowUnit")}` : t("deleteSelectedDaily");
  }

  function deleteSelectedDailyRows() {
    if (!selectedDailyIds.size) {
      showToast(t("noSelectedDailyToast"));
      return;
    }
    const count = selectedDailyIds.size;
    data.daily = data.daily.filter((row) => !selectedDailyIds.has(row.id));
    selectedDailyIds.clear();
    persist(false);
    populateControls();
    render();
    showToast(`${t("deletedSelectedDailyToast")} ${count} ${t("rowUnit")}`);
  }

  function setWeeklyDeleteButtonText() {
    const button = document.getElementById("deleteSelectedWeeklyBtn");
    if (!button) return;
    const count = selectedWeeklyIds.size;
    button.textContent = count ? `${t("deleteSelectedWeekly")} (${count})` : t("deleteSelectedWeekly");
    button.title = count ? `${t("selectedCountText")} ${count} ${t("rowUnit")}` : t("deleteSelectedWeekly");
  }

  function deleteSelectedWeeklyRows() {
    if (!selectedWeeklyIds.size) {
      showToast(t("noSelectedWeeklyToast"));
      return;
    }
    const count = selectedWeeklyIds.size;
    data.weekly = data.weekly.filter((row) => !selectedWeeklyIds.has(row.id));
    selectedWeeklyIds.clear();
    persist(false);
    populateControls();
    render();
    showToast(`${t("deletedSelectedWeeklyToast")} ${count} ${t("rowUnit")}`);
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mini-program-dashboard-data.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result || ""));
        if (!Array.isArray(imported.daily) || !Array.isArray(imported.weekly)) {
          throw new Error("Invalid data shape");
        }
        applyDataPayload(imported);
        data.meta.sourceGeneratedAt = initialPayload.meta.generatedAt;
        persist(true);
        populateControls();
        render();
      } catch (error) {
        showToast(t("importFailToast"));
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function resetData() {
    if (!window.confirm(t("resetConfirm"))) return;
    localStorage.removeItem(storageKey);
    applyDataPayload(loadData());
    populateControls();
    render();
    showToast(t("resetToast"));
  }

  function installDataEditPanel() {
    const actions = document.querySelector(".top-actions");
    if (!document.getElementById("dataEditBtn")) {
      const button = document.createElement("button");
      button.className = "icon-button";
      button.id = "dataEditBtn";
      button.type = "button";
      button.textContent = t("dataEditButton");
      actions.insertBefore(button, document.getElementById("resetBtn"));
    }

    const addDailyButton = document.getElementById("addDailyBtn");
    if (!addDailyButton.parentElement.classList.contains("section-actions")) {
      const wrapper = document.createElement("div");
      wrapper.className = "section-actions";
      addDailyButton.parentElement.insertBefore(wrapper, addDailyButton);
      wrapper.appendChild(addDailyButton);
    }

    if (!document.getElementById("deleteSelectedDailyBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button danger-button";
      button.id = "deleteSelectedDailyBtn";
      button.type = "button";
      button.textContent = t("deleteSelectedDaily");
      addDailyButton.insertAdjacentElement("beforebegin", button);
    }

    if (!document.getElementById("copySourceDateSelect")) {
      const sourceSelect = document.createElement("select");
      sourceSelect.className = "inline-select copy-source-select";
      sourceSelect.id = "copySourceDateSelect";
      sourceSelect.title = t("copySourceDateLabel");
      addDailyButton.insertAdjacentElement("afterend", sourceSelect);
    }

    if (!document.getElementById("confirmDailyDateBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button confirm-button";
      button.id = "confirmDailyDateBtn";
      button.type = "button";
      button.textContent = t("confirmDailyDateButton");
      document.getElementById("copySourceDateSelect").insertAdjacentElement("afterend", button);
    }

    if (!document.getElementById("copySelectedDateBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button";
      button.id = "copySelectedDateBtn";
      button.type = "button";
      button.textContent = t("copySelectedDateDaily");
      document.getElementById("confirmDailyDateBtn").insertAdjacentElement("afterend", button);
    }

    const addWeeklyButton = document.getElementById("addWeeklyBtn");
    if (!addWeeklyButton.parentElement.classList.contains("section-actions")) {
      const wrapper = document.createElement("div");
      wrapper.className = "section-actions";
      addWeeklyButton.parentElement.insertBefore(wrapper, addWeeklyButton);
      wrapper.appendChild(addWeeklyButton);
    }

    if (!document.getElementById("deleteSelectedWeeklyBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button danger-button";
      button.id = "deleteSelectedWeeklyBtn";
      button.type = "button";
      button.textContent = t("deleteSelectedWeekly");
      addWeeklyButton.insertAdjacentElement("beforebegin", button);
    }

    if (!document.getElementById("autoWeeklyBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button confirm-button";
      button.id = "autoWeeklyBtn";
      button.type = "button";
      button.textContent = t("autoWeeklyButton");
      addWeeklyButton.insertAdjacentElement("beforebegin", button);
    }

    if (!document.getElementById("copyWeeklySourceDateSelect")) {
      const sourceSelect = document.createElement("select");
      sourceSelect.className = "inline-select copy-source-select";
      sourceSelect.id = "copyWeeklySourceDateSelect";
      sourceSelect.title = t("copySourceWeeklyDateLabel");
      addWeeklyButton.insertAdjacentElement("afterend", sourceSelect);
    }

    if (!document.getElementById("confirmWeeklyDateBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button confirm-button";
      button.id = "confirmWeeklyDateBtn";
      button.type = "button";
      button.textContent = t("confirmWeeklyDateButton");
      document.getElementById("copyWeeklySourceDateSelect").insertAdjacentElement("afterend", button);
    }

    if (!document.getElementById("copySelectedWeeklyDateBtn")) {
      const button = document.createElement("button");
      button.className = "secondary-button";
      button.id = "copySelectedWeeklyDateBtn";
      button.type = "button";
      button.textContent = t("copySelectedDateWeekly");
      document.getElementById("confirmWeeklyDateBtn").insertAdjacentElement("afterend", button);
    }

    if (!document.getElementById("dataEditPanel")) {
      const tabs = document.querySelector(".tabs");
      const dailySection = document.getElementById("dailySection");
      const weeklySection = document.getElementById("weeklySection");
      const panel = document.createElement("section");
      panel.className = "data-edit-panel";
      panel.id = "dataEditPanel";
      panel.hidden = true;
      tabs.insertAdjacentElement("beforebegin", panel);
      panel.appendChild(tabs);
      panel.appendChild(dailySection);
      panel.appendChild(weeklySection);
    }

  }

  function savePanelCollapseState() {
    localStorage.setItem(panelCollapseStorageKey, JSON.stringify(panelCollapseState));
  }

  function updatePanelCollapseButton(panel) {
    const button = panel.querySelector(".panel-collapse-button");
    if (!button) return;
    const collapsed = panel.classList.contains("is-collapsed");
    const label = collapsed ? t("expandButton") : t("collapseButton");
    const hiddenText = button.querySelector(".sr-only");
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-expanded", String(!collapsed));
    if (hiddenText) hiddenText.textContent = label;
  }

  function applyPanelCollapseState(panel, key) {
    panel.classList.toggle("is-collapsed", Boolean(panelCollapseState[key]));
    updatePanelCollapseButton(panel);
  }

  function installPanelCollapseControls() {
    collapsiblePanels.forEach(({ key, selector }) => {
      const panel = document.querySelector(selector);
      const heading = panel?.querySelector(".panel-heading");
      if (!panel || !heading) return;
      heading.classList.add("collapsible-heading");
      panel.dataset.collapseKey = key;

      if (!heading.querySelector(".panel-collapse-button")) {
        const button = document.createElement("button");
        button.className = "panel-collapse-button";
        button.type = "button";
        button.dataset.collapsePanel = key;
        button.innerHTML = `<span class="sr-only"></span>`;
        heading.appendChild(button);
      }

      applyPanelCollapseState(panel, key);
    });
  }

  function installCopyPanel() {
    const actions = document.querySelector(".top-actions");
    if (!document.getElementById("copyBtn")) {
      const button = document.createElement("button");
      button.className = "icon-button";
      button.id = "copyBtn";
      button.type = "button";
      button.textContent = t("copyButton");
      actions.insertBefore(button, document.getElementById("resetBtn"));
    }

    if (!document.getElementById("copyPanel")) {
      const panel = document.createElement("section");
      panel.className = "copy-panel";
      panel.id = "copyPanel";
      panel.hidden = true;
      document.querySelector(".filters").insertAdjacentElement("afterend", panel);
    }
    renderCopyPanel();
  }

  function installCloudControls() {
    const actions = document.querySelector(".top-actions");
    if (!document.getElementById("cloudSyncBtn")) {
      const button = document.createElement("button");
      button.className = "icon-button";
      button.id = "cloudSyncBtn";
      button.type = "button";
      button.textContent = t("syncButton");
      actions.insertBefore(button, document.getElementById("resetBtn"));
    }
    renderCloudControls();
  }

  function installBrandManagePanel() {
    const actions = document.querySelector(".top-actions");
    if (!document.getElementById("brandManageBtn")) {
      const button = document.createElement("button");
      button.className = "icon-button";
      button.id = "brandManageBtn";
      button.type = "button";
      button.textContent = t("brandManageButton");
      actions.insertBefore(button, document.getElementById("copyBtn") || document.getElementById("resetBtn"));
    }

    if (!document.getElementById("brandManagePanel")) {
      const panel = document.createElement("section");
      panel.className = "brand-manage-panel";
      panel.id = "brandManagePanel";
      panel.hidden = true;
      panel.innerHTML = `
        <div class="brand-manage-heading">
          <div>
            <h2>${escapeHtml(t("brandManageTitle"))}</h2>
            <span class="brand-manage-hint">${escapeHtml(t("brandManageHint"))}</span>
          </div>
        </div>
        <div class="brand-manage-controls">
          <label>
            <span data-brand-manage-label="owner">${escapeHtml(t("brandManageOwnerLabel"))}</span>
            <select id="brandManageOwnerSelect"></select>
          </label>
          <label>
            <span data-brand-manage-label="brand">${escapeHtml(t("brandManageNewBrandLabel"))}</span>
            <input id="brandManageNewBrandInput" type="text" />
          </label>
          <label>
            <span data-brand-manage-label="category">${escapeHtml(t("brandManageCategoryLabel"))}</span>
            <select id="brandManageCategorySelect"></select>
          </label>
          <label>
            <span data-brand-manage-label="gameZone">${escapeHtml(t("brandManageGameZoneLabel"))}</span>
            <div id="brandManageGameZoneSelect"></div>
          </label>
          <label>
            <span data-brand-manage-label="businessType">${escapeHtml(t("brandManageBusinessTypeLabel"))}</span>
            <select id="brandManageBusinessTypeSelect"></select>
          </label>
          <label>
            <span data-brand-manage-label="status">${escapeHtml(t("brandManageStatusLabel"))}</span>
            <select id="brandManageStatusSelect"></select>
          </label>
          <button class="secondary-button confirm-button" id="brandManageAddBtn" type="button">${escapeHtml(t("brandManageAddButton"))}</button>
        </div>
        <div class="brand-manage-list" id="brandManageList"></div>
      `;
      const copyPanel = document.getElementById("copyPanel");
      (copyPanel || document.querySelector(".filters")).insertAdjacentElement("afterend", panel);
    }
    renderBrandManagePanel();
  }

  function renderCopyPanel() {
    const panel = document.getElementById("copyPanel");
    if (!panel) return;
    const copy = data.meta.copy;
    const groups = copyFieldGroups
      .map(
        (group) => `
          <div class="copy-group">
            <h3>${escapeHtml(group.title)}</h3>
            ${group.fields
              .map(
                ([key, label]) => `
                  <label>
                    ${escapeHtml(label)}
                    <input type="text" value="${escapeAttr(copy[key] ?? defaultCopy[key] ?? "")}" data-copy-field="${escapeAttr(key)}" />
                  </label>
                `,
              )
              .join("")}
          </div>
        `,
      )
      .join("");
    panel.innerHTML = `
      <div class="copy-panel-heading">
        <div>
          <h2>${escapeHtml(t("copyPanelTitle"))}</h2>
          <span>${escapeHtml(t("copyPanelHint"))}</span>
        </div>
      </div>
      <div class="copy-grid">${groups}</div>
      <div class="copy-wide-grid">
        <label>
          ${escapeHtml(t("statusOptionsLabel"))}
          <textarea rows="3" data-status-options>${escapeHtml(statusOptions().join(" | "))}</textarea>
          <span>${escapeHtml(t("statusOptionsHint"))}</span>
        </label>
        <label>
          ${escapeHtml(t("dailyHeadersLabel"))}
          <textarea rows="3" data-copy-field="dailyHeaders">${escapeHtml(t("dailyHeaders"))}</textarea>
        </label>
        <label>
          ${escapeHtml(t("weeklyHeadersLabel"))}
          <textarea rows="3" data-copy-field="weeklyHeaders">${escapeHtml(t("weeklyHeaders"))}</textarea>
        </label>
      </div>
    `;
  }

  function updateCopyField(target) {
    const field = target.dataset.copyField;
    if (!field) return;
    data.meta.copy[field] = target.value;
    persist(false);
    populateControls();
    render();
  }

  function updateStatusOptions(target) {
    data.meta.statusOptions = unique(
      target.value
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean),
    );
    persist(false);
    populateControls();
    render();
  }

  function bindEvents() {
    els.metricSelect.addEventListener("change", (event) => {
      filters.metric = event.target.value;
      render();
    });
    els.dateSelect.addEventListener("change", (event) => {
      filters.date = event.target.value;
      render();
    });
    els.weekDateSelect.addEventListener("change", (event) => {
      filters.weekDate = event.target.value;
      render();
    });
    els.ownerSelect.addEventListener("change", (event) => {
      filters.owner = event.target.value;
      render();
    });
    els.statusSelect.addEventListener("change", (event) => {
      filters.status = event.target.value;
      render();
    });
    els.searchInput.addEventListener("input", (event) => {
      filters.query = event.target.value;
      render();
    });

    document.addEventListener("focusout", (event) => {
      if (event.target.matches("[contenteditable][data-table]")) {
        if (event.target.dataset.skipFocusoutOnce === "true") {
          delete event.target.dataset.skipFocusoutOnce;
          return;
        }
        updateCell(event.target);
      }
    });
    document.addEventListener("paste", pasteMetricGrid);
    document.addEventListener("dragstart", handleRowDragStart);
    document.addEventListener("dragover", handleRowDragOver);
    document.addEventListener("drop", handleRowDrop);
    document.addEventListener("dragend", handleRowDragEnd);
    document.addEventListener("change", (event) => {
      if (event.target.matches("[data-game-zone-option]")) {
        updateRowGameZones(event.target);
      }
      if (event.target.matches("[data-brand-new-game-zone-option]")) {
        const control = event.target.closest(".multi-select");
        updateGameZoneSummary(control, selectedGameZonesFromControl(control, event.target));
      }
      if (event.target.matches("select[data-table]")) {
        updateSelect(event.target);
      }
      if (event.target.matches(".daily-row-check")) {
        if (event.target.checked) {
          selectedDailyIds.add(event.target.dataset.id);
        } else {
          selectedDailyIds.delete(event.target.dataset.id);
        }
        const visibleChecks = Array.from(document.querySelectorAll(".daily-row-check"));
        const selectAll = document.getElementById("dailySelectAll");
        if (selectAll) {
          selectAll.checked = visibleChecks.length > 0 && visibleChecks.every((check) => check.checked);
          selectAll.indeterminate = visibleChecks.some((check) => check.checked) && !selectAll.checked;
        }
        setDailyDeleteButtonText();
      }
      if (event.target.matches("#dailySelectAll")) {
        document.querySelectorAll(".daily-row-check").forEach((check) => {
          check.checked = event.target.checked;
          if (event.target.checked) {
            selectedDailyIds.add(check.dataset.id);
          } else {
            selectedDailyIds.delete(check.dataset.id);
          }
        });
        event.target.indeterminate = false;
        setDailyDeleteButtonText();
      }
      if (event.target.matches(".weekly-row-check")) {
        if (event.target.checked) {
          selectedWeeklyIds.add(event.target.dataset.id);
        } else {
          selectedWeeklyIds.delete(event.target.dataset.id);
        }
        const visibleChecks = Array.from(document.querySelectorAll(".weekly-row-check"));
        const selectAll = document.getElementById("weeklySelectAll");
        if (selectAll) {
          selectAll.checked = visibleChecks.length > 0 && visibleChecks.every((check) => check.checked);
          selectAll.indeterminate = visibleChecks.some((check) => check.checked) && !selectAll.checked;
        }
        setWeeklyDeleteButtonText();
      }
      if (event.target.matches("#weeklySelectAll")) {
        document.querySelectorAll(".weekly-row-check").forEach((check) => {
          check.checked = event.target.checked;
          if (event.target.checked) {
            selectedWeeklyIds.add(check.dataset.id);
          } else {
            selectedWeeklyIds.delete(check.dataset.id);
          }
        });
        event.target.indeterminate = false;
        setWeeklyDeleteButtonText();
      }
      if (event.target.matches("#copySourceDateSelect")) {
        copySourceDate = event.target.value;
        populateControls();
      }
      if (event.target.matches("#copyWeeklySourceDateSelect")) {
        copyWeeklySourceDate = event.target.value;
        populateControls();
      }
      if (event.target.matches("#brandManageOwnerSelect")) {
        brandManageOwner = event.target.value;
        renderBrandManagePanel();
      }
      if (event.target.matches("[data-brand-rename]")) {
        renameManagedBrand(event.target.dataset.owner, event.target.dataset.brand, event.target.value);
      }
      if (event.target.matches("[data-brand-category-edit]")) {
        updateManagedBrandCategory(event.target.dataset.owner, event.target.dataset.brand, event.target.value);
      }
      if (event.target.matches("[data-brand-game-zone-edit]")) {
        const control = event.target.closest(".multi-select");
        updateManagedBrandGameZone(
          event.target.dataset.owner,
          event.target.dataset.brand,
          selectedGameZonesFromControl(control, event.target),
          control,
        );
      }
      if (event.target.matches("[data-brand-business-edit]")) {
        updateManagedBrandBusinessType(event.target.dataset.owner, event.target.dataset.brand, event.target.value);
      }
      if (event.target.matches("[data-copy-field]")) {
        updateCopyField(event.target);
      }
      if (event.target.matches("[data-status-options]")) {
        updateStatusOptions(event.target);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.target.matches("[contenteditable]") && event.key === "Enter") {
        event.preventDefault();
        event.target.blur();
      }
      if (event.target.matches("#brandManageNewBrandInput") && event.key === "Enter") {
        event.preventDefault();
        addManagedBrand();
      }
      if (event.target.matches("[data-brand-rename]") && event.key === "Enter") {
        event.preventDefault();
        event.target.blur();
      }
    });
    document.addEventListener("click", (event) => {
      const collapseButton = event.target.closest("[data-collapse-panel]");
      if (collapseButton) {
        const key = collapseButton.dataset.collapsePanel;
        const panel = collapseButton.closest(".panel");
        if (!panel || !key) return;
        panelCollapseState[key] = !panel.classList.contains("is-collapsed");
        applyPanelCollapseState(panel, key);
        savePanelCollapseState();
        return;
      }
      if (event.target.closest("#brandManageAddBtn")) {
        addManagedBrand();
        return;
      }
      const brandDeleteButton = event.target.closest("[data-brand-delete]");
      if (brandDeleteButton) {
        deleteManagedBrand(brandDeleteButton.dataset.owner, brandDeleteButton.dataset.brand);
        return;
      }
      const deleteButton = event.target.closest("[data-delete]");
      if (deleteButton) {
        deleteRow(deleteButton.dataset.delete, deleteButton.dataset.id);
      }
      const tab = event.target.closest(".tab");
      if (tab) {
        document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
        document
          .querySelectorAll(".table-section")
          .forEach((section) => section.classList.toggle("active", section.id === tab.dataset.target));
      }
      if (event.target.closest("#copyBtn")) {
        const panel = document.getElementById("copyPanel");
        panel.hidden = !panel.hidden;
      }
      if (event.target.closest("#brandManageBtn")) {
        const panel = document.getElementById("brandManagePanel");
        panel.hidden = !panel.hidden;
        renderBrandManagePanel();
      }
      if (event.target.closest("#dataEditBtn")) {
        const panel = document.getElementById("dataEditPanel");
        panel.hidden = !panel.hidden;
      }
      const sortButton = event.target.closest("[data-sort-table][data-sort-field]");
      if (sortButton) {
        const tableName = sortButton.dataset.sortTable;
        const field = sortButton.dataset.sortField;
        const current = tableSort[tableName];
        tableSort[tableName] = {
          field,
          direction: current && current.field === field && current.direction === "asc" ? "desc" : "asc",
        };
        saveTableSortState(tableName);
        persist(false);
        render();
      }
    });

    document.getElementById("saveBtn").addEventListener("click", saveCurrentData);
    document.getElementById("cloudSyncBtn").addEventListener("click", () => loadCloudData({ force: true }));
    document.getElementById("exportBtn").addEventListener("click", exportData);
    document.getElementById("importBtn").addEventListener("click", () => els.importFile.click());
    document.getElementById("resetBtn").addEventListener("click", resetData);
    document.getElementById("deleteSelectedDailyBtn").addEventListener("click", deleteSelectedDailyRows);
    document.getElementById("addDailyBtn").addEventListener("click", addDailyRow);
    document.getElementById("confirmDailyDateBtn").addEventListener("click", confirmDailySourceDate);
    document.getElementById("copySelectedDateBtn").addEventListener("click", copySelectedDateDailyRows);
    document.getElementById("deleteSelectedWeeklyBtn").addEventListener("click", deleteSelectedWeeklyRows);
    document.getElementById("autoWeeklyBtn").addEventListener("click", regenerateWeeklyRows);
    document.getElementById("addWeeklyBtn").addEventListener("click", addWeeklyRow);
    document.getElementById("confirmWeeklyDateBtn").addEventListener("click", confirmWeeklySourceDate);
    document.getElementById("copySelectedWeeklyDateBtn").addEventListener("click", copySelectedDateWeeklyRows);
    els.importFile.addEventListener("change", (event) => {
      importData(event.target.files[0]);
      event.target.value = "";
    });
  }

  function render() {
    renderStaticText();
    renderBrandManagePanel();
    installPanelCollapseControls();
    renderSourceLine();
    renderKpis();
    renderDailyBrandNewOrderRanking();
    renderOwnerNewOrderRanking();
    renderWeeklyOwnerChart();
    renderMovers();
    renderRentPanel();
    renderDailyTable();
    renderWeeklyTable();
    renderCopyPanel();
  }

  installDataEditPanel();
  installCopyPanel();
  installCloudControls();
  installBrandManagePanel();
  installPanelCollapseControls();
  syncWeeklyFromDaily(false);
  populateControls();
  bindEvents();
  render();
  initCloudSync();
})();
