export const DIFFICULTIES = ["Dễ", "Vừa", "Khó"];

export const UNITS = [
  "g",
  "kg",
  "ml",
  "l",
  "quả",
  "củ",
  "miếng",
  "lát",
  "nhánh",
  "tép",
  "bó",
  "gói",
  "lon",
  "muỗng cà phê",
  "muỗng canh",
  "chén",
];

export const LIMITS = { title: 120, summary: 320, ingredientName: 80, note: 120, stepText: 1000 };

export const STATUS_LABELS = {
  draft: "Nháp",
  pending: "Chờ duyệt",
  rejected: "Bị từ chối",
  approved: "Đã duyệt",
};
export const STATUS_ORDER = ["draft", "pending", "rejected", "approved"];

const FIELD_LABELS = {
  title: "tên món",
  summary: "mô tả",
  category: "loại món",
  prepMinutes: "thời gian chuẩn bị",
  cookMinutes: "thời gian nấu",
  difficulty: "độ khó",
  servings: "khẩu phần",
  ingredients: "nguyên liệu",
  steps: "các bước làm",
};

export const ids = {
  title: "re-title",
  summary: "re-summary",
  category: "re-category",
  prep: "re-prep",
  cook: "re-cook",
  difficulty: "re-difficulty",
  servings: "re-servings",
  tags: "re-tags",
  cover: "re-cover",
  ingName: (rowId) => `re-ing-${rowId}-name`,
  ingQty: (rowId) => `re-ing-${rowId}-qty`,
  ingUnit: (rowId) => `re-ing-${rowId}-unit`,
  ingNote: (rowId) => `re-ing-${rowId}-note`,
  stepText: (rowId) => `re-step-${rowId}-text`,
  stepTimer: (rowId) => `re-step-${rowId}-timer`,
  stepImage: (rowId) => `re-step-${rowId}-image`,
  addIngredient: "re-add-ingredient",
  addStep: "re-add-step",
};

let rowCounter = 0;
const nextRowId = () => `r${++rowCounter}`;

export const emptyIngredient = () => ({
  id: nextRowId(),
  name: "",
  quantityType: "exact",
  quantity: "",
  unit: "",
  note: "",
});
export const emptyStep = () => ({ id: nextRowId(), text: "", timerMinutes: "", image: null });

const numberText = (value) => (value === undefined || value === null ? "" : String(value));

export function emptyForm() {
  return {
    title: "",
    summary: "",
    image: null,
    category: "",
    prepMinutes: "",
    cookMinutes: "",
    difficulty: "",
    servings: "",
    tags: "",
    ingredients: [emptyIngredient()],
    steps: [emptyStep()],
  };
}

export function formFromContent(content) {
  if (!content) return emptyForm();
  const ingredients = (content.ingredients ?? []).map((item) => ({
    id: nextRowId(),
    name: item.name ?? "",
    quantityType: item.quantityType === "to-taste" ? "to-taste" : "exact",
    quantity: numberText(item.quantity),
    unit: item.unit ?? "",
    note: item.note ?? "",
  }));
  const steps = [...(content.steps ?? [])]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((step) => ({
      id: nextRowId(),
      text: step.text ?? "",
      timerMinutes: step.timerMinutes ? String(step.timerMinutes) : "",
      image: step.image || null,
    }));
  return {
    title: content.title ?? "",
    summary: content.summary ?? "",
    image: content.image || null,
    category: content.category ? String(content.category._id ?? content.category) : "",
    prepMinutes: numberText(content.prepMinutes),
    cookMinutes: numberText(content.cookMinutes),
    difficulty: content.difficulty ?? "",
    servings: numberText(content.servings),
    tags: (content.tags ?? []).join(", "),
    ingredients: ingredients.length ? ingredients : [emptyIngredient()],
    steps: steps.length ? steps : [emptyStep()],
  };
}

const isBlankIngredient = (row) =>
  !row.name.trim() && !row.quantity.trim() && !row.unit && !row.note.trim();
const isBlankStep = (row) => {
  const timer = row.timerMinutes.trim();
  return !row.text.trim() && !row.image && (timer === "" || Number(timer) === 0);
};

export const filledIngredients = (form) =>
  form.ingredients.filter((row) => !isBlankIngredient(row));
export const filledSteps = (form) => form.steps.filter((row) => !isBlankStep(row));

const decimalOf = (text) => Number(text.trim().replace(",", "."));

const isWholeNumber = (text, min, max = Infinity) => {
  if (!/^\d+$/.test(text)) return false;
  const value = Number(text);
  return value >= min && value <= max;
};

export function validateForm(form, { forSubmit }) {
  const errors = {};
  const title = form.title.trim();
  if (!title) errors[ids.title] = "Vui lòng nhập tên món.";
  else if (title.length > LIMITS.title) errors[ids.title] = `Tên món tối đa ${LIMITS.title} ký tự.`;

  const summary = form.summary.trim();
  if (forSubmit && !summary) errors[ids.summary] = "Vui lòng nhập mô tả ngắn.";
  else if (summary.length > LIMITS.summary)
    errors[ids.summary] = `Mô tả tối đa ${LIMITS.summary} ký tự.`;

  if (forSubmit && !form.category) errors[ids.category] = "Vui lòng chọn loại món.";

  [
    [ids.prep, form.prepMinutes, "Nhập thời gian chuẩn bị (phút)."],
    [ids.cook, form.cookMinutes, "Nhập thời gian nấu (phút)."],
  ].forEach(([id, raw, missing]) => {
    const text = raw.trim();
    if (!text) {
      if (forSubmit) errors[id] = missing;
    } else if (!isWholeNumber(text, 0)) {
      errors[id] = "Nhập số phút là số nguyên từ 0 trở lên.";
    }
  });

  if (forSubmit && !form.difficulty) errors[ids.difficulty] = "Vui lòng chọn độ khó.";

  const servings = form.servings.trim();
  if (!servings) {
    if (forSubmit) errors[ids.servings] = "Nhập số khẩu phần.";
  } else if (!isWholeNumber(servings, 1, 50)) {
    errors[ids.servings] = "Khẩu phần là số nguyên từ 1 đến 50.";
  }

  const ingredients = filledIngredients(form);
  if (forSubmit && ingredients.length === 0) {
    errors[ids.ingName(form.ingredients[0].id)] = "Thêm ít nhất một nguyên liệu.";
  }
  ingredients.forEach((row) => {
    const name = row.name.trim();
    if (!name) errors[ids.ingName(row.id)] = "Nhập tên nguyên liệu.";
    else if (name.length > LIMITS.ingredientName) {
      errors[ids.ingName(row.id)] = `Tên nguyên liệu tối đa ${LIMITS.ingredientName} ký tự.`;
    }
    if (row.quantityType === "exact") {
      const quantity = decimalOf(row.quantity);
      if (!row.quantity.trim() || !Number.isFinite(quantity) || quantity <= 0) {
        errors[ids.ingQty(row.id)] = "Nhập số lượng lớn hơn 0.";
      }
      if (!UNITS.includes(row.unit)) errors[ids.ingUnit(row.id)] = "Chọn đơn vị.";
    }
    if (row.note.trim().length > LIMITS.note) {
      errors[ids.ingNote(row.id)] = `Ghi chú tối đa ${LIMITS.note} ký tự.`;
    }
  });

  const steps = filledSteps(form);
  if (forSubmit && steps.length === 0) {
    errors[ids.stepText(form.steps[0].id)] = "Thêm ít nhất một bước làm.";
  }
  steps.forEach((row) => {
    const text = row.text.trim();
    if (!text) errors[ids.stepText(row.id)] = "Nhập nội dung bước làm.";
    else if (text.length > LIMITS.stepText) {
      errors[ids.stepText(row.id)] = `Nội dung bước tối đa ${LIMITS.stepText} ký tự.`;
    }
    const timer = row.timerMinutes.trim();
    if (timer && !isWholeNumber(timer, 0)) {
      errors[ids.stepTimer(row.id)] = "Hẹn giờ là số phút nguyên từ 0 trở lên.";
    }
  });

  return errors;
}

export function buildPayload(form) {
  const payload = {
    title: form.title.trim(),
    summary: form.summary.trim(),
    image: form.image || null,
    category: form.category || null,
    tags: [
      ...new Set(
        form.tags
          .split(",")
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
      ),
    ],
    ingredients: filledIngredients(form).map((row) => {
      const item = { name: row.name.trim(), quantityType: row.quantityType };
      if (row.quantityType === "exact") {
        item.quantity = decimalOf(row.quantity);
        item.unit = row.unit;
      }
      if (row.note.trim()) item.note = row.note.trim();
      return item;
    }),
    steps: filledSteps(form).map((row, index) => ({
      order: index + 1,
      text: row.text.trim(),
      image: row.image || null,
      timerMinutes: row.timerMinutes.trim() ? Number(row.timerMinutes.trim()) : 0,
    })),
  };
  if (form.prepMinutes.trim()) payload.prepMinutes = Number(form.prepMinutes.trim());
  if (form.cookMinutes.trim()) payload.cookMinutes = Number(form.cookMinutes.trim());
  if (form.difficulty) payload.difficulty = form.difficulty;
  if (form.servings.trim()) payload.servings = Number(form.servings.trim());
  return payload;
}

export const contentOf = (recipe) => recipe?.draft ?? recipe?.published ?? null;
export const recipeTitle = (recipe) => contentOf(recipe)?.title || "Chưa có tiêu đề";

export function formatDateTime(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(date);
}

export function friendlySubmitError(message) {
  const match = /^Thiếu thông tin bắt buộc.*: ([^:]+)\.$/.exec(message || "");
  if (match) {
    const labels = match[1]
      .split(",")
      .map((key) => FIELD_LABELS[key.trim()])
      .filter(Boolean);
    if (labels.length) return `Chưa gửi duyệt được, còn thiếu: ${labels.join(", ")}.`;
  }
  return message || "Chưa gửi duyệt được. Vui lòng thử lại.";
}
