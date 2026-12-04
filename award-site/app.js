const EVENT_TYPES = [
  "100公尺",
  "200公尺",
  "400公尺",
  "800公尺",
  "1500公尺",
  "跳遠",
  "鉛球",
  "跳高",
  "400公尺接力",
  "400公尺男女混合接力",
  "1200公尺接力",
  "全部",
];

const GRADE_PAGE_ORDER = [
  "全部",
  "國一",
  "國二",
  "國三",
  "高一",
  "高二",
  "高三",
  "七年",
  "八年",
  "九年",
  "十年",
  "十一年",
  "十二年",
];

const TEMPLATE_LABELS = {
  T1: "中學部個人",
  T2: "雙語部個人",
  T3: "雙語部接力",
  T4: "雙語部接力 11 年級以上",
  T5: "中學部接力",
};

const SETTINGS_STORAGE_KEY = "nehs-award-certificate-settings";
const TEMPLATE_LAYOUT_STORAGE_KEY = "nehs-award-template-layouts-v3";
const LEGACY_TEMPLATE_LAYOUT_STORAGE_KEY = "nehs-award-template-layouts";
const RECORD_SNAPSHOT_STORAGE_KEY = "nehs-award-record-snapshot-v1";
const UPDATE_POPUP_SESSION_KEY = "nehs-award-update-popup";
const MANUAL_EDITS_STORAGE_KEY = "nehs-award-manual-edits-v1";

const RANK_OPTIONS = [
  { rank: 1, rankText: "第一名", rankEn: "1st Place" },
  { rank: 2, rankText: "第二名", rankEn: "2nd Place" },
  { rank: 3, rankText: "第三名", rankEn: "3rd Place" },
  { rank: 4, rankText: "第四名", rankEn: "4th Place" },
  { rank: 5, rankText: "第五名", rankEn: "5th Place" },
  { rank: 6, rankText: "第六名", rankEn: "6th Place" },
];

const GRADE_OPTIONS = [
  { label: "國一", gradeNumber: 7, schoolUnit: "國中部", department: "中學部" },
  { label: "國二", gradeNumber: 8, schoolUnit: "國中部", department: "中學部" },
  { label: "國三", gradeNumber: 9, schoolUnit: "國中部", department: "中學部" },
  { label: "高一", gradeNumber: 10, schoolUnit: "高中部", department: "中學部" },
  { label: "高二", gradeNumber: 11, schoolUnit: "高中部", department: "中學部" },
  { label: "高三", gradeNumber: 12, schoolUnit: "高中部", department: "中學部" },
  { label: "七年", gradeNumber: 7, schoolUnit: "雙語部", department: "雙語部" },
  { label: "八年", gradeNumber: 8, schoolUnit: "雙語部", department: "雙語部" },
  { label: "九年", gradeNumber: 9, schoolUnit: "雙語部", department: "雙語部" },
  { label: "十年", gradeNumber: 10, schoolUnit: "雙語部", department: "雙語部" },
  { label: "十一年", gradeNumber: 11, schoolUnit: "雙語部", department: "雙語部" },
  { label: "十二年", gradeNumber: 12, schoolUnit: "雙語部", department: "雙語部" },
];

const DEFAULT_CERTIFICATE_SETTINGS = {
  title: "一一五學年度全校運動大會",
  dateText: "中華民國一一五年十一月十五日",
  showBackground: true,
  fontScalePct: 100,
  showRecordNote: true,
};

const A4_POINTS = {
  width: 595.2755905511812,
  height: 841.8897637795277,
};

const DEFAULT_TEMPLATE_LAYOUT = {
  mainUpPt: 35,
  praiseDownPt: 10,
  dateDownPt: 10,
  titleFontPt: 28,
  titleBold: true,
  eventLabelsBold: true,
  footerBold: true,
};

const TEMPLATE_LAYOUT_DEFAULTS = {
  T1: { ...DEFAULT_TEMPLATE_LAYOUT },
  T2: { ...DEFAULT_TEMPLATE_LAYOUT },
  T3: { ...DEFAULT_TEMPLATE_LAYOUT },
  T4: { ...DEFAULT_TEMPLATE_LAYOUT },
  T5: { ...DEFAULT_TEMPLATE_LAYOUT },
};

const INLINE_NAME_CENTER_X = 355;
const INDIVIDUAL_NAME_RIGHT_PT = 8;
const T2_ENAME_RIGHT_PT = 8;
const RELAY_NAME_COLUMNS = [332, 418];
const RELAY_NAME_UP_PT = 28;
const RELAY_CLASSMATE_X = 465;
const T5_SECOND_ROW_NAME_Y = 520;
const T4_NAME_RIGHT_PT = 12;
const T5_NAME_RIGHT_PT = 10;
const RELAY_EVENT_LINES_UP_PT = 20;
const BILINGUAL_RELAY_EVENT_LINES_EXTRA_UP_PT = 10;
const AWARD_LIST_ROWS_PER_PAGE = 16;
const MAX_UPDATE_ITEMS = 40;
const FONT_SCALE_CENTER_X = A4_POINTS.width / 2;
const FONT_SCALE_CENTER_Y = 334;

const manualEdits = loadManualEdits();
const baseAwards = (window.AWARD_RECORDS ?? []).map(normalizeAward);
let awards = applyManualEdits();
const initialRecordUpdateState = detectRecordUpdates();

const state = {
  type: "全部",
  eventName: "全部",
  gradePage: "全部",
  department: "全部",
  query: "",
  selected: new Set(),
  focusedId: null,
  previewIndex: 0,
  tuningTemplate: "T1",
  certificateSettings: loadCertificateSettings(),
  templateLayouts: loadTemplateLayouts(),
  recordUpdates: initialRecordUpdateState.updates,
  hasPreviousRecordSnapshot: initialRecordUpdateState.hasPrevious,
  dataUpdatedAt: getDataUpdatedAt(),
};

const els = {
  adminSettings: document.querySelector("#adminSettings"),
  historyButton: document.querySelector("#historyButton"),
  historyDialog: document.querySelector("#historyDialog"),
  historySummary: document.querySelector("#historySummary"),
  historyList: document.querySelector("#historyList"),
  templatePreview: document.querySelector("#templatePreview"),
  templateTuning: document.querySelector("#templateTuning"),
  searchInput: document.querySelector("#searchInput"),
  typeButtons: document.querySelector("#typeButtons"),
  gradePages: document.querySelector("#gradePages"),
  eventPicker: document.querySelector("#eventPicker"),
  eventPickerCount: document.querySelector("#eventPickerCount"),
  awardRows: document.querySelector("#awardRows"),
  emptyState: document.querySelector("#emptyState"),
  visibleCount: document.querySelector("#visibleCount"),
  selectedCountTop: document.querySelector("#selectedCountTop"),
  updateNotifyButton: document.querySelector("#updateNotifyButton"),
  updateCount: document.querySelector("#updateCount"),
  selectedCountToolbar: document.querySelector("#selectedCountToolbar"),
  metricVisible: document.querySelector("#metricVisible"),
  metricSelected: document.querySelector("#metricSelected"),
  metricTemplates: document.querySelector("#metricTemplates"),
  metricEvents: document.querySelector("#metricEvents"),
  resultSubtitle: document.querySelector("#resultSubtitle"),
  selectAll: document.querySelector("#selectAll"),
  clearSelection: document.querySelector("#clearSelection"),
  awardListPrint: document.querySelector("#awardListPrint"),
  previewPrint: document.querySelector("#previewPrint"),
  previewDialog: document.querySelector("#previewDialog"),
  printPreview: document.querySelector("#printPreview"),
  awardListDialog: document.querySelector("#awardListDialog"),
  awardListCount: document.querySelector("#awardListCount"),
  awardListPreview: document.querySelector("#awardListPreview"),
  awardListName: document.querySelector("#awardListName"),
  awardListDetail: document.querySelector("#awardListDetail"),
  printAwardList: document.querySelector("#printAwardList"),
  updateDialog: document.querySelector("#updateDialog"),
  updateSummary: document.querySelector("#updateSummary"),
  updateTimestamp: document.querySelector("#updateTimestamp"),
  updateList: document.querySelector("#updateList"),
  markUpdatesRead: document.querySelector("#markUpdatesRead"),
  resultTitle: document.querySelector("#resultTitle"),
  previewTemplate: document.querySelector("#previewTemplate"),
  showRecordNoteInput: document.querySelector("#showRecordNoteInput"),
  certificatePreviewList: document.querySelector("#certificatePreviewList"),
  certificatePrintStack: document.querySelector("#certificatePrintStack"),
  printRoot: document.querySelector("#printRoot"),
  previewName: document.querySelector("#previewName"),
  previewDetail: document.querySelector("#previewDetail"),
  templateDialog: document.querySelector("#templateDialog"),
  templateGallery: document.querySelector("#templateGallery"),
  tuningDialog: document.querySelector("#tuningDialog"),
  tuneTemplateSelect: document.querySelector("#tuneTemplateSelect"),
  tuneMainUp: document.querySelector("#tuneMainUp"),
  tunePraiseDown: document.querySelector("#tunePraiseDown"),
  tuneDateDown: document.querySelector("#tuneDateDown"),
  tuneTitleSize: document.querySelector("#tuneTitleSize"),
  tuneTitleBold: document.querySelector("#tuneTitleBold"),
  tuneEventLabelsBold: document.querySelector("#tuneEventLabelsBold"),
  tuneFooterBold: document.querySelector("#tuneFooterBold"),
  tunePreviewBadge: document.querySelector("#tunePreviewBadge"),
  tunePreviewTitle: document.querySelector("#tunePreviewTitle"),
  tunePreviewDetail: document.querySelector("#tunePreviewDetail"),
  tunePreviewStage: document.querySelector("#tunePreviewStage"),
  tunePreviewOverlay: document.querySelector("#tunePreviewOverlay"),
  resetTune: document.querySelector("#resetTune"),
  saveTune: document.querySelector("#saveTune"),
  settingsDialog: document.querySelector("#settingsDialog"),
  addRecord: document.querySelector("#addRecord"),
  recordDialog: document.querySelector("#recordDialog"),
  recordDialogTitle: document.querySelector("#recordDialogTitle"),
  recordGradeSelect: document.querySelector("#recordGradeSelect"),
  recordClassInput: document.querySelector("#recordClassInput"),
  recordNamesInput: document.querySelector("#recordNamesInput"),
  recordEventInput: document.querySelector("#recordEventInput"),
  recordEventEnInput: document.querySelector("#recordEventEnInput"),
  recordRankSelect: document.querySelector("#recordRankSelect"),
  recordScoreInput: document.querySelector("#recordScoreInput"),
  recordNoteInput: document.querySelector("#recordNoteInput"),
  recordDelete: document.querySelector("#recordDelete"),
  recordRestore: document.querySelector("#recordRestore"),
  recordSave: document.querySelector("#recordSave"),
  certificateTitleInput: document.querySelector("#certificateTitleInput"),
  certificateDateInput: document.querySelector("#certificateDateInput"),
  showBackgroundInput: document.querySelector("#showBackgroundInput"),
  fontScaleInput: document.querySelector("#fontScaleInput"),
  saveSettings: document.querySelector("#saveSettings"),
  resetSettings: document.querySelector("#resetSettings"),
};

function loadCertificateSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CERTIFICATE_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      title: cleanSetting(parsed.title, DEFAULT_CERTIFICATE_SETTINGS.title),
      dateText: cleanSetting(parsed.dateText, DEFAULT_CERTIFICATE_SETTINGS.dateText),
      showBackground:
        typeof parsed.showBackground === "boolean"
          ? parsed.showBackground
          : DEFAULT_CERTIFICATE_SETTINGS.showBackground,
      showRecordNote:
        typeof parsed.showRecordNote === "boolean"
          ? parsed.showRecordNote
          : DEFAULT_CERTIFICATE_SETTINGS.showRecordNote,
      fontScalePct: clampFontScale(parsed.fontScalePct),
    };
  } catch {
    return { ...DEFAULT_CERTIFICATE_SETTINGS };
  }
}

function clampFontScale(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return DEFAULT_CERTIFICATE_SETTINGS.fontScalePct;
  return Math.min(150, Math.max(100, Math.round(number / 10) * 10));
}

function getFontScale() {
  return clampFontScale(state.certificateSettings.fontScalePct) / 100;
}

function loadTemplateLayouts() {
  try {
    const raw = localStorage.getItem(TEMPLATE_LAYOUT_STORAGE_KEY);
    const legacyRaw = raw
      ? null
      : localStorage.getItem("nehs-award-template-layouts-v2") ??
        localStorage.getItem(LEGACY_TEMPLATE_LAYOUT_STORAGE_KEY);
    const parsed = JSON.parse(raw ?? legacyRaw ?? "{}");
    return Object.fromEntries(
      Object.keys(TEMPLATE_LAYOUT_DEFAULTS).map((template) => [
        template,
        normalizeTemplateLayout(
          raw
            ? parsed[template]
            : {
                ...parsed[template],
                titleBold: true,
                eventLabelsBold: true,
                footerBold: true,
              },
          TEMPLATE_LAYOUT_DEFAULTS[template],
        ),
      ]),
    );
  } catch {
    return cloneTemplateLayoutDefaults();
  }
}

function loadRecordSnapshot() {
  try {
    const raw = localStorage.getItem(RECORD_SNAPSHOT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.records ? parsed : null;
  } catch {
    return null;
  }
}

function loadManualEdits() {
  try {
    const raw = localStorage.getItem(MANUAL_EDITS_STORAGE_KEY);
    if (!raw) return { edited: {}, added: [], deleted: [] };
    const parsed = JSON.parse(raw);
    return {
      edited: parsed.edited && typeof parsed.edited === "object" ? parsed.edited : {},
      added: Array.isArray(parsed.added) ? parsed.added : [],
      deleted: Array.isArray(parsed.deleted) ? parsed.deleted : [],
    };
  } catch {
    return { edited: {}, added: [], deleted: [] };
  }
}

function persistManualEdits() {
  localStorage.setItem(MANUAL_EDITS_STORAGE_KEY, JSON.stringify(manualEdits));
}

function applyManualEdits() {
  const deletedSet = new Set(manualEdits.deleted);
  const merged = baseAwards
    .filter((item) => !deletedSet.has(item.id))
    .map((item) =>
      manualEdits.edited[item.id]
        ? normalizeAward({ ...item, ...manualEdits.edited[item.id], id: item.id, isManual: true })
        : item,
    );
  const manualAdded = manualEdits.added
    .filter((item) => !deletedSet.has(item.id))
    .map((item) => normalizeAward({ ...item, isManual: true }));
  return [...merged, ...manualAdded];
}

function refreshAwards() {
  awards = applyManualEdits();
  render();
}

function classifyTypeText(eventName) {
  if (eventName.includes("400公尺") && eventName.includes("接力") && eventName.includes("混合"))
    return "400公尺男女混合接力";
  if (eventName.includes("400公尺") && eventName.includes("接力")) return "400公尺接力";
  if (eventName.includes("1200公尺") && eventName.includes("接力")) return "1200公尺接力";
  if (eventName.includes("100公尺") && !eventName.includes("接力")) return "100公尺";
  if (eventName.includes("200公尺")) return "200公尺";
  if (eventName.includes("400公尺") && !eventName.includes("接力")) return "400公尺";
  if (eventName.includes("800公尺")) return "800公尺";
  if (eventName.includes("1500公尺")) return "1500公尺";
  if (eventName.includes("跳遠")) return "跳遠";
  if (eventName.includes("鉛球")) return "鉛球";
  if (eventName.includes("跳高")) return "跳高";
  return "全部";
}

function parseGroupText(eventName) {
  const match = eventName.match(/男子組|女子組|混合組/);
  if (match) return match[0];
  if (eventName.includes("混合")) return "混合組";
  return "";
}

function parseNamesInput(value) {
  return String(value ?? "")
    .split(/[\n、，,\/]+/)
    .map((name) => name.trim())
    .filter(Boolean);
}

function openRecordDialog(recordId) {
  const isEdit = Boolean(recordId);
  const item = isEdit ? awards.find((award) => award.id === recordId) : null;
  if (isEdit && !item) return;

  els.recordDialog.dataset.editingId = recordId ?? "";
  els.recordDialogTitle.textContent = isEdit ? "編輯名單" : "新增名單";
  els.recordGradeSelect.value = item?.gradeLabel ?? "國一";
  els.recordClassInput.value = item?.className ?? "";
  els.recordNamesInput.value = item ? item.people.map((person) => person.raw).join("\n") : "";
  els.recordEventInput.value = item?.eventName ?? "";
  els.recordEventEnInput.value = item?.eventEn ?? "";
  els.recordRankSelect.value = String(item?.rank ?? 1);
  els.recordScoreInput.value = item?.score ?? "";
  els.recordNoteInput.value = item?.note ?? "";
  els.recordDelete.style.display = isEdit ? "" : "none";
  els.recordRestore.style.display = isEdit && manualEdits.edited[recordId] ? "" : "none";
  els.recordDialog.showModal();
}

function saveRecordFromForm() {
  const gradeOption = GRADE_OPTIONS.find((option) => option.label === els.recordGradeSelect.value);
  const names = parseNamesInput(els.recordNamesInput.value);
  const rankOption = RANK_OPTIONS.find(
    (option) => option.rank === Number(els.recordRankSelect.value),
  );
  const eventName = els.recordEventInput.value.trim();

  if (!gradeOption || !names.length || !eventName || !rankOption) {
    window.alert("請填寫：年級、姓名、比賽項目、名次。");
    return;
  }

  const fields = {
    department: gradeOption.department,
    schoolUnit: gradeOption.schoolUnit,
    gradeNumber: gradeOption.gradeNumber,
    gradeLabel: gradeOption.label,
    className: els.recordClassInput.value.trim(),
    eventName,
    eventEn: els.recordEventEnInput.value.trim(),
    type: classifyTypeText(eventName),
    group: parseGroupText(eventName),
    rank: rankOption.rank,
    rankText: rankOption.rankText,
    rankEn: rankOption.rankEn,
    score: els.recordScoreInput.value.trim(),
    note: els.recordNoteInput.value.trim(),
    rawName: names.join(" / "),
    members: names.length > 1 ? names : null,
  };

  const editingId = els.recordDialog.dataset.editingId;
  if (editingId) {
    const addedIndex = manualEdits.added.findIndex((record) => record.id === editingId);
    if (addedIndex >= 0) {
      manualEdits.added[addedIndex] = { ...manualEdits.added[addedIndex], ...fields };
    } else {
      manualEdits.edited[editingId] = fields;
    }
  } else {
    manualEdits.added.push({ id: `manual-${Date.now()}`, ...fields });
  }

  persistManualEdits();
  refreshAwards();
  els.recordDialog.close();
}

function deleteRecordFromForm() {
  const editingId = els.recordDialog.dataset.editingId;
  if (!editingId) return;
  if (!window.confirm("確定要刪除這筆名單？自動更新的原始資料會被隱藏。")) return;

  const addedIndex = manualEdits.added.findIndex((record) => record.id === editingId);
  if (addedIndex >= 0) {
    manualEdits.added.splice(addedIndex, 1);
  } else {
    delete manualEdits.edited[editingId];
    if (!manualEdits.deleted.includes(editingId)) manualEdits.deleted.push(editingId);
  }
  state.selected.delete(editingId);

  persistManualEdits();
  refreshAwards();
  els.recordDialog.close();
}

function restoreRecordFromForm() {
  const editingId = els.recordDialog.dataset.editingId;
  if (!editingId || !manualEdits.edited[editingId]) return;
  delete manualEdits.edited[editingId];
  persistManualEdits();
  refreshAwards();
  els.recordDialog.close();
}

function detectRecordUpdates() {
  const previous = loadRecordSnapshot();
  const currentRecords = Object.fromEntries(
    baseAwards.map((item) => {
      const snapshot = buildRecordSnapshot(item);
      return [getRecordSnapshotKey(snapshot), snapshot];
    }),
  );

  if (!previous?.records) {
    return { hasPrevious: false, updates: [] };
  }

  const updates = [];
  const previousRecords = previous.records;

  baseAwards.forEach((item) => {
    const current = buildRecordSnapshot(item);
    const old = previousRecords[getRecordSnapshotKey(current)];

    if (!old) {
      updates.push({
        type: "added",
        recordId: current.recordId,
        eventName: current.eventName,
        people: current.people,
        classText: current.classText,
        time: current.enteredAt || getDataUpdatedAt(),
        diffs: [
          {
            label: "新增",
            from: "",
            to: `${current.rankText} ${current.rankEn} · ${current.score}`.trim(),
          },
        ],
      });
      return;
    }

    const diffs = getRecordDiffs(old, current);
    if (diffs.length) {
      updates.push({
        type: diffs.some((diff) => diff.field === "score") ? "score" : "changed",
        recordId: item.id,
        eventName: current.eventName,
        people: current.people,
        classText: current.classText,
        time: current.enteredAt || old.enteredAt || getDataUpdatedAt(),
        diffs,
      });
    }
  });

  Object.entries(previousRecords).forEach(([recordId, old]) => {
    if (currentRecords[recordId]) return;
    updates.push({
      type: "removed",
      recordId: old.recordId,
      eventName: old.eventName,
      people: old.people,
      classText: old.classText,
      time: old.enteredAt || getDataUpdatedAt(),
      diffs: [{ label: "移除", from: `${old.rankText} · ${old.score}`, to: "" }],
    });
  });

  updates.sort(compareRecordUpdates);
  return { hasPrevious: true, updates };
}

function buildRecordSnapshot(item) {
  return {
    recordId: item.id,
    eventName: item.eventName,
    rank: item.rank,
    rankText: item.rankText,
    rankEn: item.rankEn,
    people: item.people.map((person) => person.raw || person.name).join("、"),
    classText: `${item.schoolUnit} ${
      item.department === "雙語部" ? formatBilingualClass(item) : formatMiddleClass(item)
    }`,
    score: item.score || "",
    note: item.note || "",
    enteredAt: item.enteredAt || "",
  };
}

function getRecordSnapshotKey(snapshot) {
  return [snapshot.eventName, snapshot.classText, snapshot.people].join("||");
}

function getRecordDiffs(old, current) {
  const fields = [
    ["score", "成績"],
    ["note", "備註"],
    ["rankText", "名次"],
    ["rankEn", "英文名次"],
    ["people", "姓名"],
    ["classText", "班級"],
    ["eventName", "比賽名稱"],
  ];

  return fields
    .filter(([field]) => String(old[field] ?? "") !== String(current[field] ?? ""))
    .map(([field, label]) => ({
      field,
      label,
      from: String(old[field] ?? ""),
      to: String(current[field] ?? ""),
    }));
}

function compareRecordUpdates(a, b) {
  const priority = { score: 0, added: 1, changed: 2, removed: 3 };
  const priorityDiff = (priority[a.type] ?? 9) - (priority[b.type] ?? 9);
  if (priorityDiff) return priorityDiff;
  return getTimeValue(b.time) - getTimeValue(a.time);
}

function getTimeValue(value) {
  if (!value) return 0;
  const normalized = String(value).replace(" ", "T");
  const time = Date.parse(normalized);
  return Number.isFinite(time) ? time : 0;
}

function getDataUpdatedAt() {
  if (window.AWARD_RECORDS_UPDATED_AT) return window.AWARD_RECORDS_UPDATED_AT;
  return awards
    .map((item) => item.enteredAt)
    .filter(Boolean)
    .sort((a, b) => getTimeValue(b) - getTimeValue(a))[0] ?? "";
}

function persistRecordSnapshot() {
  const snapshot = {
    updatedAt: getDataUpdatedAt(),
    savedAt: new Date().toISOString(),
    records: Object.fromEntries(
      awards.map((item) => {
        const snapshot = buildRecordSnapshot(item);
        return [getRecordSnapshotKey(snapshot), snapshot];
      }),
    ),
  };
  localStorage.setItem(RECORD_SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshot));
}

function cloneTemplateLayoutDefaults() {
  return Object.fromEntries(
    Object.entries(TEMPLATE_LAYOUT_DEFAULTS).map(([template, layout]) => [
      template,
      { ...layout },
    ]),
  );
}

function normalizeTemplateLayout(layout, fallback) {
  return {
    mainUpPt: cleanNumber(layout?.mainUpPt, fallback.mainUpPt),
    praiseDownPt: cleanNumber(layout?.praiseDownPt, fallback.praiseDownPt),
    dateDownPt: cleanNumber(layout?.dateDownPt, fallback.dateDownPt),
    titleFontPt: cleanNumber(layout?.titleFontPt, fallback.titleFontPt),
    titleBold:
      typeof layout?.titleBold === "boolean" ? layout.titleBold : fallback.titleBold,
    eventLabelsBold:
      typeof layout?.eventLabelsBold === "boolean"
        ? layout.eventLabelsBold
        : fallback.eventLabelsBold,
    footerBold:
      typeof layout?.footerBold === "boolean" ? layout.footerBold : fallback.footerBold,
  };
}

function cleanNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function cleanSetting(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function normalizeAward(record) {
  const people = record.members
    ? record.members.map(splitName)
    : [splitName(record.rawName)];
  const template = getTemplate({ ...record, people });

  return {
    ...record,
    people,
    name: people[0]?.name ?? "",
    ename: people[0]?.ename ?? "",
    template,
  };
}

function splitName(raw) {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  const chineseParts = cleaned.match(/[\u3400-\u9fff·．・]+/g) ?? [];
  const name = chineseParts.join("");
  const ename = cleaned
    .replace(/[\u3400-\u9fff·．・]/g, " ")
    .replace(/[\/,，、]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    raw: cleaned,
    name: name || cleaned,
    ename: name ? ename : "",
  };
}

function getTemplate(record) {
  const isRelay = Boolean(record.members?.length || record.people?.length > 1);

  if (record.department === "雙語部" && isRelay && record.gradeNumber >= 11) {
    return "T4";
  }

  if (record.department === "雙語部" && isRelay) {
    return "T3";
  }

  if (record.department === "中學部" && isRelay) {
    return "T5";
  }

  if (record.department === "雙語部") {
    return "T2";
  }

  return "T1";
}

function init() {
  renderTypeButtons();
  bindEvents();
  render();
  renderUpdateNotification();
  if (!state.hasPreviousRecordSnapshot || !state.recordUpdates.length) {
    persistRecordSnapshot();
  }
  maybeShowUpdateDialog();
}

function renderTypeButtons() {
  els.typeButtons.innerHTML = EVENT_TYPES.map((type) => {
    const active = type === state.type ? " active" : "";
    return `<button class="type-button${active}" data-type="${type}" type="button">${type}</button>`;
  }).join("");
}

function renderEventPicker() {
  const gradePages = getGradePages();
  const events = getEventPickerData();
  const baseCount = awards.filter(
    (item) => matchesTypeDepartmentQuery(item) && matchesGradePage(item),
  ).length;

  els.eventPickerCount.textContent = `${events.length} 項`;
  els.gradePages.innerHTML = gradePages
    .map((grade) => {
      const active = grade === state.gradePage ? " active" : "";
      return `<button class="grade-tab${active}" data-grade-page="${escapeHtml(grade)}" type="button">${escapeHtml(grade)}</button>`;
    })
    .join("");

  if (!events.length) {
    els.eventPicker.innerHTML = `<div class="event-picker-empty">此條件下沒有比賽項目</div>`;
    return;
  }

  const allActive = state.eventName === "全部" ? " active" : "";
  const allButton = `
    <button class="event-filter-button${allActive}" data-event-name="全部" type="button">
      <span>
        <strong>全部比賽</strong>
        <small>${baseCount} 筆名單</small>
      </span>
    </button>
  `;

  const eventButtons = events
    .map((event) => {
      const active = state.eventName === event.name ? " active" : "";
      const noteBadge =
        event.noteCount > 0
          ? `<b class="event-note-badge">紀錄 ${event.noteCount}</b>`
          : "";
      return `
        <button class="event-filter-button${active}" data-event-name="${escapeHtml(event.name)}" type="button">
          <span>
            <strong>${escapeHtml(event.name)}</strong>
            <small>${escapeHtml(event.type)} · ${event.count} 筆名單</small>
          </span>
          ${noteBadge}
        </button>
      `;
    })
    .join("");

  els.eventPicker.innerHTML = allButton + eventButtons;
}

function bindEvents() {
  els.templatePreview.addEventListener("click", () => {
    renderTemplateGallery();
    els.templateDialog.showModal();
  });

  els.templateTuning.addEventListener("click", () => {
    hydrateTuningForm();
    renderTuningPreview();
    els.tuningDialog.showModal();
  });

  els.adminSettings.addEventListener("click", () => {
    hydrateSettingsForm();
    els.settingsDialog.showModal();
  });

  els.historyButton.addEventListener("click", () => {
    els.historyDialog.showModal();
    loadUpdateHistory();
  });

  els.searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.trim().toLowerCase();
    render();
  });

  els.typeButtons.addEventListener("click", (event) => {
    const button = event.target.closest("[data-type]");
    if (!button) return;
    state.type = button.dataset.type;
    state.eventName = "全部";
    state.gradePage = "全部";
    state.focusedId = null;
    renderTypeButtons();
    render();
  });

  els.gradePages.addEventListener("click", (event) => {
    const button = event.target.closest("[data-grade-page]");
    if (!button) return;
    state.gradePage = button.dataset.gradePage;
    state.eventName = "全部";
    state.focusedId = null;
    render();
  });

  els.eventPicker.addEventListener("click", (event) => {
    const button = event.target.closest("[data-event-name]");
    if (!button) return;
    state.eventName = button.dataset.eventName;
    state.focusedId = null;
    render();
  });

  document.querySelectorAll("[data-department]").forEach((button) => {
    button.addEventListener("click", () => {
      state.department = button.dataset.department;
      state.eventName = "全部";
      state.gradePage = "全部";
      state.focusedId = null;
      document
        .querySelectorAll("[data-department]")
        .forEach((item) => item.classList.toggle("active", item === button));
      render();
    });
  });

  els.selectAll.addEventListener("change", () => {
    const visible = getVisibleAwards();
    if (els.selectAll.checked) {
      visible.forEach((item) => state.selected.add(item.id));
    } else {
      visible.forEach((item) => state.selected.delete(item.id));
    }
    state.focusedId = visible[0]?.id ?? null;
    render();
  });

  els.clearSelection.addEventListener("click", () => {
    state.selected.clear();
    state.focusedId = null;
    render();
  });

  els.addRecord.addEventListener("click", () => {
    openRecordDialog(null);
  });

  els.recordSave.addEventListener("click", () => {
    saveRecordFromForm();
  });

  els.recordDelete.addEventListener("click", () => {
    deleteRecordFromForm();
  });

  els.recordRestore.addEventListener("click", () => {
    restoreRecordFromForm();
  });

  els.previewPrint.addEventListener("click", () => {
    state.previewIndex = 0;
    renderPreview();
    els.previewDialog.showModal();
  });

  els.showRecordNoteInput.addEventListener("change", () => {
    state.certificateSettings.showRecordNote = els.showRecordNoteInput.checked;
    persistCertificateSettings();
    renderPreview();
    renderTemplateGallery();
  });

  els.printPreview.addEventListener("click", () => {
    const items = getPreviewAwards();
    if (!items.length) return;
    renderCertificatePrintRoot(items);
    waitForPrintAssets(els.printRoot).then(() => {
      window.print();
    });
  });

  els.awardListPrint.addEventListener("click", () => {
    renderAwardListDialog();
    els.awardListDialog.showModal();
  });

  els.printAwardList.addEventListener("click", () => {
    const items = getAwardListItems();
    if (!items.length) return;
    renderAwardListPrintRoot(items);
    waitForPrintAssets(els.printRoot).then(() => {
      window.print();
    });
  });

  els.updateNotifyButton.addEventListener("click", () => {
    renderUpdateNotification();
    els.updateDialog.showModal();
  });

  els.markUpdatesRead.addEventListener("click", () => {
    persistRecordSnapshot();
    state.recordUpdates = [];
    state.hasPreviousRecordSnapshot = true;
    renderUpdateNotification();
    render();
    els.updateDialog.close();
  });

  els.saveSettings.addEventListener("click", () => {
    state.certificateSettings = {
      title: cleanSetting(
        els.certificateTitleInput.value,
        DEFAULT_CERTIFICATE_SETTINGS.title,
      ),
      dateText: cleanSetting(
        els.certificateDateInput.value,
        DEFAULT_CERTIFICATE_SETTINGS.dateText,
      ),
      showBackground: els.showBackgroundInput.checked,
    };
    persistCertificateSettings();
    renderPreview();
    renderTemplateGallery();
    els.settingsDialog.close();
  });

  els.resetSettings.addEventListener("click", () => {
    state.certificateSettings = { ...DEFAULT_CERTIFICATE_SETTINGS };
    persistCertificateSettings();
    hydrateSettingsForm();
    renderPreview();
    renderTemplateGallery();
    renderTuningPreview();
  });

  els.tuneTemplateSelect.addEventListener("change", () => {
    state.tuningTemplate = els.tuneTemplateSelect.value;
    hydrateTuningForm();
    renderTuningPreview();
  });

  [
    els.tuneMainUp,
    els.tunePraiseDown,
    els.tuneDateDown,
    els.tuneTitleSize,
  ].forEach((input) => {
    input.addEventListener("input", () => {
      updateTemplateLayoutFromForm();
    });
  });

  [els.tuneTitleBold, els.tuneEventLabelsBold, els.tuneFooterBold].forEach((input) => {
    input.addEventListener("change", () => {
      updateTemplateLayoutFromForm();
    });
  });

  els.fontScaleInput.addEventListener("change", () => {
    state.certificateSettings.fontScalePct = clampFontScale(els.fontScaleInput.value);
    persistCertificateSettings();
    renderTuningPreview();
    renderPreview();
    renderTemplateGallery();
  });

  els.resetTune.addEventListener("click", () => {
    state.templateLayouts[state.tuningTemplate] = {
      ...TEMPLATE_LAYOUT_DEFAULTS[state.tuningTemplate],
    };
    persistTemplateLayouts();
    hydrateTuningForm();
    renderTuningPreview();
    renderPreview();
    renderTemplateGallery();
  });

  els.saveTune.addEventListener("click", () => {
    updateTemplateLayoutFromForm();
    els.tuningDialog.close();
  });
}

function hydrateSettingsForm() {
  els.certificateTitleInput.value = state.certificateSettings.title;
  els.certificateDateInput.value = state.certificateSettings.dateText;
  els.showBackgroundInput.checked = state.certificateSettings.showBackground;
}

function persistCertificateSettings() {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(state.certificateSettings));
}

function hydrateTuningForm() {
  const layout = getTemplateLayout(state.tuningTemplate);
  els.tuneTemplateSelect.value = state.tuningTemplate;
  els.tuneMainUp.value = layout.mainUpPt;
  els.tunePraiseDown.value = layout.praiseDownPt;
  els.tuneDateDown.value = layout.dateDownPt;
  els.tuneTitleSize.value = layout.titleFontPt;
  els.tuneTitleBold.checked = layout.titleBold;
  els.tuneEventLabelsBold.checked = layout.eventLabelsBold;
  els.tuneFooterBold.checked = layout.footerBold;
  els.fontScaleInput.value = String(clampFontScale(state.certificateSettings.fontScalePct));
}

function updateTemplateLayoutFromForm() {
  state.templateLayouts[state.tuningTemplate] = normalizeTemplateLayout(
    {
      mainUpPt: els.tuneMainUp.value,
      praiseDownPt: els.tunePraiseDown.value,
      dateDownPt: els.tuneDateDown.value,
      titleFontPt: els.tuneTitleSize.value,
      titleBold: els.tuneTitleBold.checked,
      eventLabelsBold: els.tuneEventLabelsBold.checked,
      footerBold: els.tuneFooterBold.checked,
    },
    TEMPLATE_LAYOUT_DEFAULTS[state.tuningTemplate],
  );
  persistTemplateLayouts();
  renderTuningPreview();
  renderPreview();
  renderTemplateGallery();
}

function persistTemplateLayouts() {
  localStorage.setItem(TEMPLATE_LAYOUT_STORAGE_KEY, JSON.stringify(state.templateLayouts));
}

function getTemplateLayout(template) {
  return state.templateLayouts[template] ?? TEMPLATE_LAYOUT_DEFAULTS[template];
}

function matchesTypeDepartmentQuery(item) {
  const matchesType = state.type === "全部" || item.type === state.type;
  const matchesDepartment = state.department === "全部" || item.department === state.department;
  return matchesType && matchesDepartment && matchesSearch(item);
}

function matchesGradePage(item) {
  return state.gradePage === "全部" || item.gradeLabel === state.gradePage;
}

function getVisibleAwards() {
  return awards
    .filter((item) => {
      const matchesEvent = state.eventName === "全部" || item.eventName === state.eventName;
      return matchesTypeDepartmentQuery(item) && matchesGradePage(item) && matchesEvent;
    })
    .sort(compareAwards);
}

function compareAwardGroups(a, b) {
  if (a.type !== b.type) {
    const typeOrder = (type) => {
      const index = EVENT_TYPES.indexOf(type);
      return index === -1 ? EVENT_TYPES.length : index;
    };
    return typeOrder(a.type) - typeOrder(b.type) || a.type.localeCompare(b.type, "zh-Hant");
  }
  const gradeOrder = b.gradeNumber - a.gradeNumber;
  if (gradeOrder) return gradeOrder;
  const groupOrder = (group) => group === "男子組" ? 0 : group === "女子組" ? 1 : 2;
  return groupOrder(a.group) - groupOrder(b.group);
}

function compareAwards(a, b) {
  return (
    compareAwardGroups(a, b) ||
    a.eventName.localeCompare(b.eventName, "zh-Hant") ||
    a.rank - b.rank
  );
}

function matchesSearch(item) {
  const haystack = [
    item.department,
    item.schoolUnit,
    item.gradeLabel,
    item.className,
    item.eventName,
    item.type,
    item.score,
    ...item.people.flatMap((person) => [person.name, person.ename, person.raw]),
  ]
    .join(" ")
    .toLowerCase();
  return !state.query || haystack.includes(state.query);
}

function getGradePages() {
  const pages = new Set(
    awards.filter(matchesTypeDepartmentQuery).map((item) => item.gradeLabel),
  );
  return ["全部", ...[...pages].sort(compareGradePages)];
}

function compareGradePages(a, b) {
  const ai = GRADE_PAGE_ORDER.indexOf(a);
  const bi = GRADE_PAGE_ORDER.indexOf(b);
  if (ai !== -1 || bi !== -1) {
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  }
  return a.localeCompare(b, "zh-Hant");
}

function getEventPickerData() {
  const byEvent = new Map();
  awards
    .filter((item) => matchesTypeDepartmentQuery(item) && matchesGradePage(item))
    .forEach((item) => {
      const current = byEvent.get(item.eventName) ?? {
        name: item.eventName,
        type: item.type,
        gradeNumber: item.gradeNumber,
        group: item.group,
        eventEn: item.eventEn,
        count: 0,
        noteCount: 0,
      };
      current.count += 1;
      if (item.note) current.noteCount += 1;
      byEvent.set(item.eventName, current);
    });

  return [...byEvent.values()].sort(
    (a, b) => compareAwardGroups(a, b) || a.name.localeCompare(b.name, "zh-Hant"),
  );
}

function ensureEventFilters() {
  const gradePages = getGradePages();
  if (!gradePages.includes(state.gradePage)) state.gradePage = "全部";

  const events = getEventPickerData();
  if (
    state.eventName !== "全部" &&
    !events.some((event) => event.name === state.eventName)
  ) {
    state.eventName = "全部";
  }
}

function getSelectedAwards() {
  return awards.filter((item) => state.selected.has(item.id)).sort(compareAwards);
}

function getPreviewAward() {
  const visible = getVisibleAwards();
  const selectedVisible = visible.find((item) => state.selected.has(item.id));
  const focusedVisible = visible.find((item) => item.id === state.focusedId);
  return selectedVisible ?? focusedVisible ?? getSelectedAwards()[0] ?? visible[0];
}

function getPreviewAwards() {
  const selected = getSelectedAwards();
  if (selected.length) return selected;
  const focused = getPreviewAward();
  return focused ? [focused] : [];
}

function render() {
  ensureEventFilters();
  const visible = getVisibleAwards();

  renderTypeButtons();
  renderEventPicker();

  els.visibleCount.textContent = visible.length;
  els.selectedCountTop.textContent = state.selected.size;
  els.selectedCountToolbar.textContent = state.selected.size;
  els.awardListPrint.disabled = state.selected.size === 0;
  els.metricVisible.textContent = visible.length;
  els.metricSelected.textContent = state.selected.size;
  els.metricTemplates.textContent = new Set(visible.map((item) => item.template)).size;
  els.metricEvents.textContent = new Set(visible.map((item) => item.eventName)).size;
  els.resultTitle.textContent = buildResultTitle();
  els.resultSubtitle.textContent = buildResultSubtitle(visible);
  els.emptyState.hidden = visible.length > 0;
  els.emptyState.textContent = awards.length === 0 ? "尚無成績" : "找不到符合條件的名單";

  els.selectAll.checked = visible.length > 0 && visible.every((item) => state.selected.has(item.id));
  els.selectAll.indeterminate =
    visible.some((item) => state.selected.has(item.id)) && !els.selectAll.checked;

  els.awardRows.innerHTML = visible.map(renderRow).join("");
  bindRowEvents();
  renderPreview();
}

function buildResultSubtitle(visible) {
  const types = new Set(visible.map((item) => item.type)).size;
  const events = new Set(visible.map((item) => item.eventName)).size;
  return `${events} 個比賽項目 · ${types} 種類型 · ${visible.length} 筆名單`;
}

function buildResultTitle() {
  const parts = [];
  if (state.type !== "全部") parts.push(state.type);
  if (state.gradePage !== "全部") parts.push(state.gradePage);
  if (state.eventName !== "全部") parts.push(state.eventName);
  if (state.department !== "全部") parts.push(state.department);
  if (state.query) parts.push(`搜尋：${state.query}`);
  return parts.length ? parts.join(" · ") : "全部名單";
}

function hasRecordUpdate(recordId) {
  return state.recordUpdates.some((update) => update.recordId === recordId);
}

function renderUpdateNotification() {
  const count = state.recordUpdates.length;
  els.updateCount.textContent = count;
  els.updateNotifyButton.disabled = count === 0;
  els.updateNotifyButton.classList.toggle("is-empty", count === 0);
  els.updateNotifyButton.title = count
    ? `有 ${count} 筆名單變更`
    : `目前沒有新變更。資料更新時間：${formatDisplayTime(state.dataUpdatedAt)}`;

  els.updateSummary.textContent = count
    ? `偵測到 ${count} 筆名單變更，包含成績、備註、名次、姓名或班級調整。`
    : "目前沒有新的名單變更。";
  els.updateTimestamp.textContent = `資料更新時間：${formatDisplayTime(state.dataUpdatedAt)}`;

  if (!count) {
    els.updateList.innerHTML = `<div class="update-empty">目前沒有待確認的更新。</div>`;
    els.markUpdatesRead.disabled = true;
    return;
  }

  els.markUpdatesRead.disabled = false;
  const visibleUpdates = state.recordUpdates.slice(0, MAX_UPDATE_ITEMS);
  const moreCount = count - visibleUpdates.length;
  els.updateList.innerHTML = [
    ...visibleUpdates.map(renderUpdateItem),
    moreCount > 0
      ? `<div class="update-more">另有 ${moreCount} 筆更新未顯示，標記已讀前請先確認完整名單。</div>`
      : "",
  ].join("");
}

function renderUpdateItem(update) {
  const tone = update.type === "score" ? " score" : "";
  const diffs = update.diffs
    .map(
      (diff) => `
        <li>
          <span>${escapeHtml(diff.label)}</span>
          <strong>${escapeHtml(formatDiffValue(diff.from))}</strong>
          <em>→</em>
          <strong>${escapeHtml(formatDiffValue(diff.to))}</strong>
        </li>
      `,
    )
    .join("");

  return `
    <article class="update-item${tone}">
      <div class="update-item-head">
        <span>${escapeHtml(update.type === "score" ? "成績更正" : updateLabel(update.type))}</span>
        <strong>${escapeHtml(update.people || "名單資料")}</strong>
        <small>${escapeHtml(update.eventName)} · ${escapeHtml(update.classText || "")}</small>
        <small>登錄/更新時間：${escapeHtml(formatDisplayTime(update.time))}</small>
      </div>
      <ul>${diffs}</ul>
    </article>
  `;
}

function updateLabel(type) {
  if (type === "added") return "新增";
  if (type === "removed") return "移除";
  return "更新";
}

function formatDiffValue(value) {
  return value || "空白";
}

function formatDisplayTime(value) {
  if (!value) return "尚未提供";
  const time = getTimeValue(value);
  if (!time) return String(value);
  return new Date(time).toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function maybeShowUpdateDialog() {
  if (!state.recordUpdates.length || !state.hasPreviousRecordSnapshot) return;
  const key = `${UPDATE_POPUP_SESSION_KEY}:${state.dataUpdatedAt}:${state.recordUpdates.length}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  setTimeout(() => {
    renderUpdateNotification();
    if (!els.updateDialog.open) els.updateDialog.showModal();
  }, 350);
}

const HISTORY_TYPE_LABELS = {
  added: "新增",
  changed: "異動",
  removed: "移除",
};

function loadUpdateHistory() {
  els.historySummary.textContent = "讀取中…";
  els.historyList.innerHTML = "";
  fetch(`./update-history.json?ts=${Date.now()}`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((history) => renderUpdateHistory(history))
    .catch(() => {
      els.historySummary.textContent =
        "目前還沒有更新紀錄。從功能啟用後的第一次資料異動開始，就會自動留下紀錄。";
    });
}

function renderUpdateHistory(history) {
  const entries = Array.isArray(history?.entries) ? [...history.entries].reverse() : [];

  if (!entries.length) {
    els.historySummary.textContent =
      "目前還沒有更新紀錄。之後每次名次或成績異動都會自動記錄在這裡。";
    els.historyList.innerHTML = "";
    return;
  }

  const latest = formatHistoryTime(entries[0].time);
  els.historySummary.textContent = `共 ${entries.length} 筆異動紀錄，最新一筆：${latest}。`;

  els.historyList.innerHTML = entries
    .map((entry) => {
      const typeLabel = HISTORY_TYPE_LABELS[entry.type] ?? "異動";
      const changeRows = (entry.changes ?? [])
        .map((change) => {
          const before = change.before ? escapeHtml(change.before) : "—";
          const after = change.after ? escapeHtml(change.after) : "—";
          return `<li><b>${escapeHtml(change.label)}</b>：${before} → ${after}</li>`;
        })
        .join("");
      return `
        <article class="update-item${entry.type === "changed" ? " score" : ""}">
          <div class="update-item-head">
            <span>${escapeHtml(typeLabel)}</span>
            <strong>${escapeHtml(entry.eventName)}</strong>
            <small>${escapeHtml(entry.people)}${entry.classText ? ` · ${escapeHtml(entry.classText)}` : ""}</small>
            <small class="history-time">${formatHistoryTime(entry.time)}</small>
          </div>
          <ul class="history-changes">${changeRows}</ul>
        </article>
      `;
    })
    .join("");
}

function formatHistoryTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value ?? "";
  return date.toLocaleString("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function renderRow(item) {
  const selected = state.selected.has(item.id) ? " selected" : "";
  const focused = state.focusedId === item.id ? " focused" : "";
  const updated = hasRecordUpdate(item.id) ? " updated" : "";
  const peopleText = item.people.map((person) => person.name).join("、");
  const enameText = item.people
    .map((person) => person.ename)
    .filter(Boolean)
    .join(" / ");
  const checked = state.selected.has(item.id) ? "checked" : "";
  const rankClass = item.rank <= 3 ? ` rank-${item.rank}` : "";
  const classText = `${item.schoolUnit} ${
    item.department === "雙語部" ? formatBilingualClass(item) : formatMiddleClass(item)
  }`;
  const noteHtml = item.note ? `<span class="record-note">${escapeHtml(item.note)}</span>` : "";
  const updateBadge = updated ? `<span class="record-update-badge">更新</span>` : "";
  const manualBadge = item.isManual ? `<span class="record-manual-badge">手動</span>` : "";

  return `
    <article class="record-card${selected}${focused}${updated}" data-id="${item.id}">
      <label class="record-select" aria-label="選取 ${escapeHtml(peopleText)}">
        <input type="checkbox" data-select="${item.id}" ${checked} />
      </label>
      <div><span class="rank${rankClass}">${item.rank}</span></div>
      <div class="name-cell">
        <strong>${escapeHtml(peopleText)}</strong>
        <span>${escapeHtml(enameText || item.eventName)}</span>
        <span class="record-event">${escapeHtml(item.eventName)}${updateBadge}${manualBadge}</span>
      </div>
      <div class="class-cell">${escapeHtml(classText)}</div>
      <div class="score-cell">
        <strong>${escapeHtml(item.score)}</strong>
        ${noteHtml}
      </div>
      <div><span class="template-badge">${item.template}</span></div>
      <div>
        <button class="record-edit" data-edit="${item.id}" type="button" aria-label="編輯 ${escapeHtml(peopleText)}">✎</button>
      </div>
    </article>
  `;
}

function bindRowEvents() {
  els.awardRows.querySelectorAll("[data-select]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.selected.add(checkbox.dataset.select);
      } else {
        state.selected.delete(checkbox.dataset.select);
      }
      state.focusedId = checkbox.dataset.select;
      render();
    });
  });

  els.awardRows.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      openRecordDialog(button.dataset.edit);
    });
  });

  els.awardRows.querySelectorAll(".record-card[data-id]").forEach((row) => {
    row.addEventListener("click", (event) => {
      if (event.target.matches("input, button")) return;
      state.focusedId = row.dataset.id;
      render();
    });
  });
}

function renderPreview() {
  els.showRecordNoteInput.checked = state.certificateSettings.showRecordNote !== false;
  const items = getPreviewAwards();

  if (!items.length) {
    state.previewIndex = 0;
    els.previewTemplate.textContent = "T1";
    els.certificatePreviewList.innerHTML = "";
    els.certificatePrintStack.innerHTML = "";
    els.printRoot.innerHTML = "";
    els.previewName.textContent = "請先勾選一筆名單";
    els.previewDetail.textContent = "選取後會顯示模板判斷與文字位置預覽。";
    els.printPreview.textContent = "列印選取獎狀";
    els.printPreview.disabled = true;
    return;
  }

  const active = items[0];
  const selectedCount = state.selected.size;
  els.previewTemplate.textContent = items.length === 1 ? active.template : `${items.length} 張`;
  els.previewName.textContent =
    items.length === 1
      ? active.people.map((person) => person.name).join("、")
      : `已選取 ${items.length} 筆名單`;
  const fontScalePct = clampFontScale(state.certificateSettings.fontScalePct);
  const fontScaleText = fontScalePct === 100 ? "" : ` · 字體放大 ${fontScalePct}%（日期除外）`;
  els.previewDetail.textContent = `${
    state.certificateSettings.showBackground ? "含底圖" : "純文字"
  }${fontScaleText} · ${selectedCount > 0 ? `已選取 ${selectedCount} 張` : "目前預覽 1 張"}，下方可向下滑動檢查；列印時會自動分頁`;
  els.printPreview.disabled = false;
  els.printPreview.textContent =
    selectedCount > 0 ? `批量列印選取 ${selectedCount} 張` : "列印目前預覽 1 張";
  const printHtml = items.map(renderCertificateStage).join("");
  els.certificatePreviewList.innerHTML = items
    .map((item, index) => renderPreviewCertificateItem(item, index, items.length))
    .join("");
  els.certificatePrintStack.innerHTML = printHtml;
  renderCertificatePrintRoot(items);
}

function renderCertificatePrintRoot(items) {
  els.printRoot.innerHTML = items.map(renderCertificateStage).join("");
}

function getAwardListItems() {
  return getSelectedAwards();
}

function renderAwardListDialog() {
  const items = getAwardListItems();

  if (!items.length) {
    els.awardListCount.textContent = "0 筆";
    els.awardListPreview.innerHTML = `
      <div class="award-list-empty">請先勾選要放入頒獎清單的名單</div>
    `;
    els.awardListName.textContent = "請先勾選名單";
    els.awardListDetail.textContent = "勾選後可產生 A4 頒獎清單，列印或存成 PDF。";
    els.printAwardList.disabled = true;
    return;
  }

  els.awardListCount.textContent = `${items.length} 筆`;
  els.awardListName.textContent = `已選取 ${items.length} 筆頒獎資料`;
  els.awardListDetail.textContent = `${summarizeAwardList(items)}。每頁最多 ${AWARD_LIST_ROWS_PER_PAGE} 筆，列印時會自動分頁。`;
  els.printAwardList.disabled = false;
  els.awardListPreview.innerHTML = renderAwardListPages(items);
  renderAwardListPrintRoot(items);
}

function renderAwardListPrintRoot(items) {
  els.printRoot.innerHTML = renderAwardListPages(items);
}

function summarizeAwardList(items) {
  const eventCount = new Set(items.map((item) => item.eventName)).size;
  const typeCount = new Set(items.map((item) => item.type)).size;
  const departments = [...new Set(items.map((item) => item.department))].join("、");
  return `${eventCount} 個比賽項目、${typeCount} 種類型、${departments || "全部部別"}`;
}

function renderAwardListPages(items) {
  const pages = chunk(items, AWARD_LIST_ROWS_PER_PAGE);
  return pages
    .map((pageItems, pageIndex) =>
      renderAwardListPage(pageItems, pageIndex, pages.length, items.length),
    )
    .join("");
}

function renderAwardListPage(items, pageIndex, pageTotal, totalCount) {
  const rows = items
    .map((item, index) =>
      renderAwardListRow(item, pageIndex * AWARD_LIST_ROWS_PER_PAGE + index),
    )
    .join("");
  return `
    <section class="award-list-page">
      <header class="award-list-page-header">
        <div>
          <p>National Experimental High School at Hsinchu Science Park</p>
          <h1>一一五學年度全校運動大會頒獎清單</h1>
        </div>
        <div>
          <strong>${pageIndex + 1} / ${pageTotal}</strong>
          <span>共 ${totalCount} 筆</span>
        </div>
      </header>
      <table class="award-list-table">
        <thead>
          <tr>
            <th>序</th>
            <th>比賽名稱</th>
            <th>名次</th>
            <th>姓名 / 隊伍</th>
            <th>班級</th>
            <th>成績 / 備註</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <footer class="award-list-page-footer">
        <span>列印日期：${escapeHtml(state.certificateSettings.dateText)}</span>
        <span>勾選名單產生</span>
      </footer>
    </section>
  `;
}

function renderAwardListRow(item, index) {
  const people = item.people
    .map((person) => {
      const ename = person.ename ? ` ${person.ename}` : "";
      return `${person.name}${ename}`;
    })
    .join("、");
  const classText = `${item.schoolUnit} ${
    item.department === "雙語部" ? formatBilingualClass(item) : formatMiddleClass(item)
  }`;
  const score = [item.score, item.note].filter(Boolean).join(" / ");
  return `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(item.eventName)}</td>
      <td>${escapeHtml(`${item.rankText} ${item.rankEn}`.trim())}</td>
      <td>${escapeHtml(people)}</td>
      <td>${escapeHtml(classText)}</td>
      <td>${escapeHtml(score)}</td>
    </tr>
  `;
}

function chunk(items, size) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

function waitForImages(root) {
  const images = [...root.querySelectorAll("img")];
  return Promise.all(
    images.map((image) => {
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    }),
  );
}

function waitForFonts() {
  if (!document.fonts?.load) return Promise.resolve();
  return Promise.all([
    document.fonts.load('22px "EduKai"'),
    document.fonts.load('22px "標楷體"'),
    document.fonts.ready,
  ]).then(() => undefined);
}

function waitForPrintAssets(root) {
  return Promise.all([waitForImages(root), waitForFonts()]).then(() => undefined);
}

function renderPreviewCertificateItem(item, index, total) {
  const names = item.people.map((person) => person.name).join("、");
  return `
    <article class="preview-certificate-item">
      <div class="preview-certificate-head">
        <span>${index + 1} / ${total}</span>
        <strong>${escapeHtml(names)}</strong>
        <small>${escapeHtml(item.eventName)} · ${escapeHtml(item.rankText)}</small>
      </div>
      ${renderCertificateStage(item)}
    </article>
  `;
}

function renderCertificateStage(item) {
  const textOnlyClass = state.certificateSettings.showBackground ? "" : " is-text-only";
  return `
    <div class="certificate-stage print-certificate${textOnlyClass}">
      <img src="./assets/certificate-background.png" alt="${escapeHtml(item.template)} 獎狀背景預覽" />
      <div class="certificate-overlay">${buildCertificateOverlay(item)}</div>
    </div>
  `;
}

function renderTemplateGallery() {
  const samples = ["T1", "T2", "T3", "T4", "T5"]
    .map((template) => awards.find((item) => item.template === template))
    .filter(Boolean);
  const textOnlyClass = state.certificateSettings.showBackground ? "" : " is-text-only";

  els.templateGallery.innerHTML = samples
    .map((item) => {
      const names = item.people.map((person) => person.name).join("、");
      return `
        <article class="template-preview-card">
          <div class="template-preview-head">
            <span class="template-badge">${item.template}</span>
            <div>
              <strong>${escapeHtml(TEMPLATE_LABELS[item.template])}</strong>
              <small>${escapeHtml(names)} · ${escapeHtml(item.eventName)}</small>
            </div>
          </div>
          <div class="certificate-stage template-certificate${textOnlyClass}">
            <img src="./assets/certificate-background.png" alt="${item.template} 獎狀背景預覽" />
            <div class="certificate-overlay">${buildCertificateOverlay(item)}</div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderTuningPreview() {
  if (!els.tunePreviewOverlay) return;
  const item = awards.find((award) => award.template === state.tuningTemplate);
  if (!item) return;

  const names = item.people.map((person) => person.name).join("、");
  els.tunePreviewBadge.textContent = item.template;
  els.tunePreviewTitle.textContent = TEMPLATE_LABELS[item.template];
  els.tunePreviewDetail.textContent = `${names} · ${item.eventName}`;
  els.tunePreviewStage.classList.toggle(
    "is-text-only",
    !state.certificateSettings.showBackground,
  );
  els.tunePreviewOverlay.innerHTML = buildCertificateOverlay(item);
}

function buildCertificateOverlay(item) {
  const isRelay = item.people.length > 1;
  const people = item.people;
  const layout = getTemplateLayout(item.template);
  const title = certCenter(
    state.certificateSettings.title,
    A4_POINTS.width / 2,
    mainY(item.template, 600),
    layout.titleFontPt,
    layout.titleBold ? "bold" : "",
  );

  if (isRelay && item.department === "雙語部") {
    const [leftX, rightX] = RELAY_NAME_COLUMNS;
    const nameRightShift = item.template === "T4" ? T4_NAME_RIGHT_PT : 0;
    const namePositions = [
      [leftX + nameRightShift, 520 + RELAY_NAME_UP_PT, leftX + nameRightShift, 496 + RELAY_NAME_UP_PT],
      [rightX + nameRightShift, 520 + RELAY_NAME_UP_PT, rightX + nameRightShift, 496 + RELAY_NAME_UP_PT],
      [leftX + nameRightShift, 468 + RELAY_NAME_UP_PT, leftX + nameRightShift, 444 + RELAY_NAME_UP_PT],
      [rightX + nameRightShift, 468 + RELAY_NAME_UP_PT, rightX + nameRightShift, 444 + RELAY_NAME_UP_PT],
    ];

    return [
      title,
      certLeft(item.schoolUnit, 135, mainY(item.template, 550), 20),
      certLeft(formatBilingualClass(item), 215, mainY(item.template, 550), 20),
      certLeft("同學", RELAY_CLASSMATE_X, mainY(item.template, 550), 20),
      ...people.flatMap((person, index) => {
        const [nameX, nameY, enameX, enameY] = namePositions[index];
        const nameMaxWidth =
          item.template === "T4"
            ? Math.min(70, Math.max(42, (RELAY_CLASSMATE_X - nameX) * 2))
            : 70;
        const enameMaxWidth =
          item.template === "T4"
            ? Math.min(86, Math.max(60, (RELAY_CLASSMATE_X - enameX) * 2))
            : 86;
        return [
          certNameCenter(person.name, nameX, mainY(item.template, nameY), 21, nameMaxWidth),
          certNameCenter(person.ename, enameX, mainY(item.template, enameY), 12, enameMaxWidth),
        ];
      }),
      ...eventLines(item, 135, 215, [395, 355, 315]),
      ...relayFooterLines(item),
    ].join("");
  }

  if (isRelay) {
    const relayNameColumns = RELAY_NAME_COLUMNS.map((x) => x + T5_NAME_RIGHT_PT);

    return [
      title,
      certLeft(item.schoolUnit, 135, mainY(item.template, 550), 20),
      certLeft(formatMiddleClass(item), 215, mainY(item.template, 550), 20),
      certLeft("同學", RELAY_CLASSMATE_X, mainY(item.template, 550), 20),
      certNameCenter(people[0]?.name ?? "", relayNameColumns[0], mainY(item.template, 550), 20, 76),
      certNameCenter(people[1]?.name ?? "", relayNameColumns[1], mainY(item.template, 550), 20, 76),
      certNameCenter(people[2]?.name ?? "", relayNameColumns[0], mainY(item.template, T5_SECOND_ROW_NAME_Y), 20, 76),
      certNameCenter(people[3]?.name ?? "", relayNameColumns[1], mainY(item.template, T5_SECOND_ROW_NAME_Y), 20, 76),
      ...eventLines(item, 135, 215, [455, 415, 375]),
      ...relayFooterLines(item),
    ].join("");
  }

  if (item.department === "雙語部") {
    return [
      title,
      certLeft(item.schoolUnit, 135, mainY(item.template, 550), 20),
      certLeft(formatBilingualClass(item), 215, mainY(item.template, 550), 20),
      certNameCenter(
        item.name,
        INLINE_NAME_CENTER_X + INDIVIDUAL_NAME_RIGHT_PT,
        mainY(item.template, 550),
        22,
        110,
      ),
      certLeft("同學", 430, mainY(item.template, 550), 20),
      item.ename
        ? certNameCenter(item.ename, 355 + T2_ENAME_RIGHT_PT, mainY(item.template, 520), 16, 150)
        : "",
      ...eventLines(item, 135, 215, [475, 435, 395]),
      ...singleFooterLines(item),
    ].join("");
  }

  return [
    title,
    certLeft(item.schoolUnit, 135, mainY(item.template, 550), 20),
    certLeft(formatMiddleClass(item), 215, mainY(item.template, 550), 20),
    certNameCenter(
      item.name,
      INLINE_NAME_CENTER_X + INDIVIDUAL_NAME_RIGHT_PT,
      mainY(item.template, 550),
      22,
      110,
    ),
    certLeft("同學", 430, mainY(item.template, 550), 20),
    ...eventLines(item, 135, 215, [505, 465, 425]),
    ...singleFooterLines(item),
  ].join("");
}

function formatMiddleClass(item) {
  const grade = item.gradeLabel.replace(/^高/, "").replace(/^國/, "");
  return `${grade}年${item.className}`;
}

function formatBilingualClass(item) {
  return `${item.gradeLabel}${item.className.replace(/\s+/g, "")}`;
}

function eventLines(item, labelX, valueX, [eventY, rankY, scoreY]) {
  const layout = getTemplateLayout(item.template);
  const labelWeight = layout.eventLabelsBold ? "bold" : "";
  const eventLineShift =
    ["T3", "T4", "T5"].includes(item.template) ? RELAY_EVENT_LINES_UP_PT : 0;
  const bilingualRelayExtraShift =
    ["T3", "T4"].includes(item.template) ? BILINGUAL_RELAY_EVENT_LINES_EXTRA_UP_PT : 0;
  const totalEventLineShift = eventLineShift + bilingualRelayExtraShift;
  const scoreLineY = mainY(item.template, scoreY + totalEventLineShift);
  return [
    certLeft("參  加", labelX, mainY(item.template, eventY + totalEventLineShift), 22, labelWeight),
    certLeft(item.eventName, valueX, mainY(item.template, eventY + totalEventLineShift), 22),
    certLeft("榮  獲", labelX, mainY(item.template, rankY + totalEventLineShift), 22, labelWeight),
    certLeft(`${item.rankText}  ${item.rankEn}`, valueX, mainY(item.template, rankY + totalEventLineShift), 22),
    certLeft("成  績", labelX, scoreLineY, 22, labelWeight),
    certLeft(item.score, valueX, scoreLineY, 22),
    item.note && state.certificateSettings.showRecordNote !== false
      ? certNoteLeft(item.note, valueX + 118, scoreLineY, 15, 220)
      : "",
  ];
}

function singleFooterLines(item) {
  const weight = getTemplateLayout(item.template).footerBold ? "bold" : "";
  return [
    certCenter("表現優異，特頒發獎狀，以資鼓勵。", A4_POINTS.width / 2, praiseY(item.template, 350), 23, weight),
    certDateCenter(state.certificateSettings.dateText, A4_POINTS.width / 2, dateY(item.template, 68), 23, weight),
  ];
}

function relayFooterLines(item) {
  const weight = getTemplateLayout(item.template).footerBold ? "bold" : "";
  return [
    certCenter("表現優異，特頒發獎狀，以資鼓勵。", A4_POINTS.width / 2, praiseY(item.template, 236), 23, weight),
    certDateCenter(state.certificateSettings.dateText, A4_POINTS.width / 2, dateY(item.template, 68), 23, weight),
  ];
}

function mainY(template, y) {
  return y + getTemplateLayout(template).mainUpPt;
}

function praiseY(template, y) {
  return y - getTemplateLayout(template).praiseDownPt;
}

function dateY(template, y) {
  return y - getTemplateLayout(template).dateDownPt;
}

function certCenter(text, x, y, fontSize, weight = "bold") {
  return certText(text, x, y, fontSize, "center", weight);
}

function certDateCenter(text, x, y, fontSize, weight = "bold") {
  return certText(text, x, y, fontSize, "center", weight, "date");
}

function certLeft(text, x, y, fontSize, weight = "bold") {
  return certText(text, x, y, fontSize, "left", weight);
}

function certNoteLeft(text, x, y, fontSize, maxWidthPt) {
  return certText(text, x, y, fontSize, "left", "bold", "note", maxWidthPt);
}

function certNameCenter(text, x, y, fontSize, maxWidthPt, weight = "bold") {
  const adjustedFontSize = fitNameFontSize(text, fontSize, maxWidthPt);
  return certText(text, x, y, adjustedFontSize, "center", weight, "name", maxWidthPt);
}

function fitNameFontSize(text, fontSize, maxWidthPt) {
  const normalized = String(text ?? "").trim();
  const asciiCount = (normalized.match(/[A-Za-z0-9]/g) ?? []).length;
  const wideCount = normalized.length - asciiCount;
  const estimatedWidth = wideCount * fontSize + asciiCount * fontSize * 0.56;
  if (estimatedWidth <= maxWidthPt) return fontSize;
  const scaled = Math.floor((fontSize * maxWidthPt) / estimatedWidth);
  return Math.max(Math.min(fontSize, scaled), Math.max(9, Math.floor(fontSize * 0.58)));
}

function certText(text, x, y, fontSize, align, weight, variant = "", maxWidthPt = null) {
  const scale = variant === "date" ? 1 : getFontScale();
  const scaledFontSize = Math.round(fontSize * scale * 100) / 100;
  const scaledX = FONT_SCALE_CENTER_X + (x - FONT_SCALE_CENTER_X) * scale;
  const scaledY = FONT_SCALE_CENTER_Y + (y - FONT_SCALE_CENTER_Y) * scale;
  const scaledMaxWidth = maxWidthPt ? Math.round(maxWidthPt * scale * 100) / 100 : null;
  const left = (scaledX / A4_POINTS.width) * 100;
  const top = ((A4_POINTS.height - scaledY) / A4_POINTS.height) * 100;
  const weightClass = weight === "bold" ? " cert-bold" : "";
  const variantClass = variant ? ` cert-${variant}` : "";
  const widthStyle = scaledMaxWidth ? ` --maxw:${scaledMaxWidth};` : "";
  return `<span class="cert-text cert-${align}${weightClass}${variantClass}" style="left:${left}%; top:${top}%; --pt:${scaledFontSize};${widthStyle}">${escapeHtml(text)}</span>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

init();
