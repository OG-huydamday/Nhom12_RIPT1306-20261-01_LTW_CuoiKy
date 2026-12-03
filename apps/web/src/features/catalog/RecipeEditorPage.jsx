import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  FileEdit,
  ImagePlus,
  ListOrdered,
  Plus,
  Save,
  Send,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { ErrorBanner, LoadingState, StatusAlert } from "../../shared/UiState";
import { MemberGate } from "./MemberGate";
import {
  checkImageFile,
  createRecipe,
  getMyRecipe,
  isAbort,
  listCategories,
  submitRecipe,
  updateRecipe,
  uploadImage,
  IMAGE_TYPES,
} from "./recipeWriteApi";
import {
  DIFFICULTIES,
  LIMITS,
  STATUS_LABELS,
  UNITS,
  buildPayload,
  contentOf,
  emptyIngredient,
  emptyStep,
  formFromContent,
  friendlySubmitError,
  ids,
  recipeTitle,
  validateForm,
} from "./recipeForm";
import "./recipeEditor.css";

const OBJECT_ID = /^[0-9a-f]{24}$/i;

function Field({ id, label, required, hint, error, className = "", children }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className={`re-field ${className}`.trim()}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="re-req" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children({
        id,
        "aria-invalid": error ? "true" : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && (
        <p className="re-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="re-error" id={`${id}-error`}>
          <AlertCircle size={16} strokeWidth={2} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function ImagePicker({ inputId, label, image, uploading, error, onPick, onClear }) {
  const inputRef = useRef(null);
  return (
    <div className="re-image">
      <label htmlFor={inputId}>{label}</label>
      <div className={`re-photo-box${image ? " has-photo" : ""}`}>
        {image ? (
          <img className="re-preview" src={image} alt={`${label} đã chọn`} />
        ) : (
          <button
            type="button"
            className="re-photo-placeholder"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus size={24} aria-hidden="true" />
            <span>{uploading ? "Đang tải ảnh lên…" : "Nhấn để chọn ảnh minh họa"}</span>
          </button>
        )}
      </div>
      <div className="re-image-actions">
        <input
          ref={inputRef}
          id={inputId}
          className="re-sr"
          type="file"
          accept={IMAGE_TYPES.join(",")}
          disabled={uploading}
          aria-describedby={`${inputId}-hint`}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onPick(file);
          }}
        />
        <button
          type="button"
          className="mr-btn"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <ImagePlus size={15} aria-hidden="true" />
          <span>{uploading ? "Đang tải…" : image ? "Đổi ảnh" : "Chọn ảnh"}</span>
        </button>
        {image && !uploading && (
          <button type="button" className="mr-btn danger-outline" onClick={onClear}>
            <Trash2 size={15} aria-hidden="true" />
            <span>Bỏ ảnh</span>
          </button>
        )}
      </div>
      <p className="re-hint" id={`${inputId}-hint`}>
        JPEG, PNG, WEBP hoặc GIF, tối đa 5MB.
      </p>
      {uploading && (
        <p className="re-hint" role="status">
          Đang tải ảnh lên…
        </p>
      )}
      <ErrorBanner>{error}</ErrorBanner>
    </div>
  );
}

function RecipeEditor({ recipe }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [meta, setMeta] = useState(recipe ?? null);
  const [form, setForm] = useState(() => formFromContent(contentOf(recipe)));
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(() => {
    if (location.state?.notice) return { type: "ok", text: location.state.notice };
    if (location.state?.error) return { type: "error", text: location.state.error };
    return null;
  });
  const [busy, setBusy] = useState("");
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState({});
  const [uploadErrors, setUploadErrors] = useState({});
  const [cats, setCats] = useState({ items: [], loading: true, error: "" });
  const [catsTry, setCatsTry] = useState(0);
  const focusNext = useRef(null);
  const controller = useRef(null);

  const recipeId = meta?.id ?? null;
  const status = meta?.moderationStatus;
  const isPublishedUpdate = Boolean(meta?.published);
  const readOnly = status === "pending";
  const uploadingAny = Object.values(uploading).some(Boolean);

  useEffect(() => {
    controller.current = new globalThis.AbortController();
    return () => controller.current.abort();
  }, []);

  useEffect(() => {
    if (location.state?.notice || location.state?.error) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    const loader = new globalThis.AbortController();
    setCats((current) => ({ ...current, loading: true, error: "" }));
    listCategories(loader.signal)
      .then((data) => setCats({ items: data.items ?? [], loading: false, error: "" }))
      .catch((error) => {
        if (!isAbort(error)) setCats({ items: [], loading: false, error: error.message });
      });
    return () => loader.abort();
  }, [catsTry]);

  useEffect(() => {
    if (cats.loading || cats.error) return;
    setForm((current) =>
      current.category && !cats.items.some((item) => String(item.id) === current.category)
        ? { ...current, category: "" }
        : current,
    );
  }, [cats]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    globalThis.addEventListener("beforeunload", warn);
    return () => globalThis.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (focusNext.current) {
      document.getElementById(focusNext.current)?.focus();
      focusNext.current = null;
    }
  });

  const forget = useCallback((keys) => {
    if (!keys.length) return;
    setErrors((current) => {
      if (!keys.some((key) => current[key])) return current;
      const rest = { ...current };
      keys.forEach((key) => delete rest[key]);
      return rest;
    });
  }, []);

  function setField(name, value, errorId) {
    setForm((current) => ({ ...current, [name]: value }));
    setDirty(true);
    forget([errorId]);
  }

  function updateRow(list, rowId, fields, errorIds = []) {
    setForm((current) => ({
      ...current,
      [list]: current[list].map((row) => (row.id === rowId ? { ...row, ...fields } : row)),
    }));
    setDirty(true);
    forget(errorIds);
  }

  function addIngredient() {
    const row = emptyIngredient();
    focusNext.current = ids.ingName(row.id);
    setForm((current) => ({ ...current, ingredients: [...current.ingredients, row] }));
    setDirty(true);
  }
  function removeIngredient(rowId) {
    focusNext.current = ids.addIngredient;
    setForm((current) => ({
      ...current,
      ingredients:
        current.ingredients.length > 1
          ? current.ingredients.filter((row) => row.id !== rowId)
          : [emptyIngredient()],
    }));
    setDirty(true);
  }
  function addStep() {
    const row = emptyStep();
    focusNext.current = ids.stepText(row.id);
    setForm((current) => ({ ...current, steps: [...current.steps, row] }));
    setDirty(true);
  }
  function removeStep(rowId) {
    focusNext.current = ids.addStep;
    setForm((current) => ({
      ...current,
      steps:
        current.steps.length > 1 ? current.steps.filter((row) => row.id !== rowId) : [emptyStep()],
    }));
    setDirty(true);
  }
  function moveStep(rowId, offset) {
    setForm((current) => {
      const from = current.steps.findIndex((row) => row.id === rowId);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= current.steps.length) return current;
      const steps = [...current.steps];
      [steps[from], steps[to]] = [steps[to], steps[from]];
      return { ...current, steps };
    });
    setDirty(true);
  }

  async function pickImage(key, file, apply) {
    const problem = checkImageFile(file);
    setUploadErrors((current) => ({ ...current, [key]: problem }));
    if (problem) return;
    setUploading((current) => ({ ...current, [key]: true }));
    try {
      const url = await uploadImage(file, controller.current.signal);
      apply(url);
      setDirty(true);
    } catch (error) {
      if (!isAbort(error)) setUploadErrors((current) => ({ ...current, [key]: error.message }));
    } finally {
      setUploading((current) => ({ ...current, [key]: false }));
    }
  }

  async function persist(mode) {
    if (busy || uploadingAny || readOnly) return;
    const found = validateForm(form, { forSubmit: mode === "submit" });
    const keys = Object.keys(found);
    if (keys.length) {
      setErrors(found);
      focusNext.current = keys[0];
      setBanner({
        type: "error",
        text: `Còn ${keys.length} chỗ cần kiểm tra. Các trường lỗi được đánh dấu bên dưới.`,
      });
      return;
    }
    setErrors({});
    setBanner(null);
    setBusy(mode);
    const payload = buildPayload(form);

    let saved;
    try {
      saved = recipeId ? await updateRecipe(recipeId, payload) : await createRecipe(payload);
    } catch (error) {
      setBusy("");
      setBanner({ type: "error", text: error.message });
      return;
    }
    const editPath = `/cong-thuc/${saved.id}/sua`;

    if (mode === "draft") {
      if (!recipeId) {
        navigate(editPath, {
          replace: true,
          state: { notice: "Đã lưu nháp. Bạn có thể tiếp tục chỉnh sửa." },
        });
        return;
      }
      applySaved(saved);
      setBusy("");
      setBanner({
        type: "ok",
        text: `Đã lưu nháp lúc ${new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}.`,
      });
      return;
    }

    try {
      await submitRecipe(saved.id);
    } catch (error) {
      const text = `Đã lưu nháp nhưng chưa gửi duyệt được. ${friendlySubmitError(error.message)}`;
      if (!recipeId) {
        navigate(editPath, { replace: true, state: { error: text } });
        return;
      }
      applySaved(saved);
      setBusy("");
      setBanner({ type: "error", text });
      return;
    }
    navigate("/cong-thuc-cua-toi", {
      state: {
        notice: isPublishedUpdate
          ? `Đã gửi cập nhật “${recipeTitle(saved)}” chờ quản trị viên duyệt.`
          : `Đã gửi “${recipeTitle(saved)}” chờ duyệt.`,
      },
    });
  }

  function applySaved(saved) {
    const server = formFromContent(contentOf(saved));
    setMeta(saved);
    setDirty(false);
    setForm((current) => ({
      ...current,
      prepMinutes: current.prepMinutes.trim() ? current.prepMinutes : server.prepMinutes,
      cookMinutes: current.cookMinutes.trim() ? current.cookMinutes : server.cookMinutes,
      servings: current.servings.trim() ? current.servings : server.servings,
      difficulty: current.difficulty || server.difficulty,
    }));
  }

  const totalMinutes =
    (/^\d+$/.test(form.prepMinutes.trim()) ? Number(form.prepMinutes) : 0) +
    (/^\d+$/.test(form.cookMinutes.trim()) ? Number(form.cookMinutes) : 0);
  const error = (id) => errors[id];

  return (
    <section className="wrap section re-page">
      <Link className="mr-link" to="/cong-thuc-cua-toi">
        ← Công thức của tôi
      </Link>
      <div className="re-titlebar">
        <h1 className="mr-title">
          {isPublishedUpdate
            ? "Cập nhật công thức đã duyệt"
            : recipeId
              ? "Sửa công thức"
              : "Viết món mới"}
        </h1>
        {status && (
          <span className={`ui-status ${status}`}>
            {status === "approved" && <CheckCircle2 size={15} strokeWidth={2} aria-hidden="true" />}
            {status === "pending" && <Clock size={15} strokeWidth={2} aria-hidden="true" />}
            {status === "rejected" && <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />}
            {status === "draft" && <FileEdit size={15} strokeWidth={2} aria-hidden="true" />}
            <span>{STATUS_LABELS[status]}</span>
          </span>
        )}
      </div>

      {status === "rejected" && (
        <StatusAlert tone="error">
          <strong>Món này bị từ chối:</strong>{" "}
          {meta.rejectReason || "Quản trị viên chưa ghi lý do."} Sửa xong, bấm
          {isPublishedUpdate ? " “Gửi cập nhật chờ duyệt” " : " “Gửi duyệt” "}để nộp lại.
        </StatusAlert>
      )}
      {readOnly && (
        <StatusAlert tone="info">
          {isPublishedUpdate
            ? "Bản cập nhật đang chờ quản trị viên duyệt nên chưa thể sửa tiếp. Bản công khai cũ vẫn giữ nguyên cho đến khi bản mới được duyệt."
            : "Món đang chờ quản trị viên duyệt nên chưa thể sửa. Bạn chỉ xem lại được nội dung đã gửi."}
        </StatusAlert>
      )}
      {isPublishedUpdate && !readOnly && (
        <StatusAlert tone="warn">
          Món này đã được duyệt công khai (v{meta.publishedVersion || 1}). Chỉnh sửa xong cần bấm
          “Gửi cập nhật chờ duyệt” để quản trị viên phê duyệt trước khi áp dụng. Lưu ý: khi bản cập
          nhật được duyệt, điểm sao và đánh giá cũ của món sẽ đặt lại về 0 (món đã lưu trong sổ tay
          của mọi người vẫn được giữ nguyên).
        </StatusAlert>
      )}
      {meta?.visibility === "hidden" && (
        <StatusAlert tone="warn">Quản trị viên đang ẩn món này khỏi trang công khai.</StatusAlert>
      )}
      {banner && (
        <StatusAlert tone={banner.type === "ok" ? "success" : "error"}>{banner.text}</StatusAlert>
      )}

      <form
        className="re-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          persist("draft");
        }}
      >
        <p className="re-hint">
          Lưu nháp chỉ cần tên món. Gửi duyệt cần đủ các mục có dấu{" "}
          <span aria-hidden="true">*</span>
          <span className="re-sr"> (dấu sao)</span>.
        </p>

        <fieldset className="re-fieldset" disabled={readOnly}>
          <section className="re-card" aria-labelledby="re-general">
            <h2 id="re-general">Thông tin chung</h2>
            <ImagePicker
              inputId={ids.cover}
              label="Ảnh bìa"
              image={form.image}
              uploading={!!uploading.cover}
              error={uploadErrors.cover}
              onPick={(file) =>
                pickImage("cover", file, (url) => setForm((c) => ({ ...c, image: url })))
              }
              onClear={() => setField("image", null)}
            />
            <div className="re-grid">
              <Field
                id={ids.title}
                label="Tên món"
                required
                error={error(ids.title)}
                className="wide"
              >
                {(p) => (
                  <input
                    {...p}
                    type="text"
                    maxLength={LIMITS.title}
                    value={form.title}
                    onChange={(e) => setField("title", e.target.value, ids.title)}
                  />
                )}
              </Field>
              <Field
                id={ids.summary}
                label="Mô tả ngắn"
                required
                error={error(ids.summary)}
                className="wide"
                hint={`${form.summary.length}/${LIMITS.summary} ký tự`}
              >
                {(p) => (
                  <textarea
                    {...p}
                    rows={3}
                    maxLength={LIMITS.summary}
                    value={form.summary}
                    onChange={(e) => setField("summary", e.target.value, ids.summary)}
                  />
                )}
              </Field>
              <Field
                id={ids.category}
                label="Loại món"
                required
                error={error(ids.category)}
                hint={cats.loading ? "Đang tải danh sách loại món…" : undefined}
              >
                {(p) => (
                  <select
                    {...p}
                    value={form.category}
                    onChange={(e) => setField("category", e.target.value, ids.category)}
                  >
                    <option value="">Chọn loại món</option>
                    {cats.items.map((item) => (
                      <option key={item.id} value={String(item.id)}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field id={ids.difficulty} label="Độ khó" required error={error(ids.difficulty)}>
                {(p) => (
                  <select
                    {...p}
                    value={form.difficulty}
                    onChange={(e) => setField("difficulty", e.target.value, ids.difficulty)}
                  >
                    <option value="">Chọn độ khó</option>
                    {DIFFICULTIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field id={ids.prep} label="Chuẩn bị (phút)" required error={error(ids.prep)}>
                {(p) => (
                  <input
                    {...p}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={form.prepMinutes}
                    onChange={(e) => setField("prepMinutes", e.target.value, ids.prep)}
                  />
                )}
              </Field>
              <Field
                id={ids.cook}
                label="Nấu (phút)"
                required
                error={error(ids.cook)}
                hint={totalMinutes > 0 ? `Tổng thời gian: ${totalMinutes} phút` : undefined}
              >
                {(p) => (
                  <input
                    {...p}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={form.cookMinutes}
                    onChange={(e) => setField("cookMinutes", e.target.value, ids.cook)}
                  />
                )}
              </Field>
              <Field
                id={ids.servings}
                label="Khẩu phần (người)"
                required
                error={error(ids.servings)}
              >
                {(p) => (
                  <input
                    {...p}
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="50"
                    step="1"
                    value={form.servings}
                    onChange={(e) => setField("servings", e.target.value, ids.servings)}
                  />
                )}
              </Field>
              <Field
                id={ids.tags}
                label="Thẻ (không bắt buộc)"
                hint="Ngăn cách bằng dấu phẩy, ví dụ: nhanh gọn, ăn chay"
              >
                {(p) => (
                  <input
                    {...p}
                    type="text"
                    value={form.tags}
                    onChange={(e) => setField("tags", e.target.value)}
                  />
                )}
              </Field>
            </div>
          </section>

          <section className="re-card" aria-labelledby="re-ingredients">
            <h2 id="re-ingredients" className="re-card-title">
              <UtensilsCrossed size={18} aria-hidden="true" />
              <span>
                Nguyên liệu{" "}
                <span className="re-req" aria-hidden="true">
                  *
                </span>
              </span>
            </h2>
            <ul className="re-rows">
              {form.ingredients.map((row, index) => {
                const toTaste = row.quantityType === "to-taste";
                return (
                  <li className="re-row re-ing" key={row.id}>
                    <Field
                      id={ids.ingName(row.id)}
                      label={`Nguyên liệu ${index + 1}`}
                      error={error(ids.ingName(row.id))}
                      className="ing-name"
                    >
                      {(p) => (
                        <input
                          {...p}
                          type="text"
                          maxLength={LIMITS.ingredientName}
                          value={row.name}
                          onChange={(e) =>
                            updateRow("ingredients", row.id, { name: e.target.value }, [
                              ids.ingName(row.id),
                            ])
                          }
                        />
                      )}
                    </Field>
                    <Field
                      id={ids.ingQty(row.id)}
                      label="Số lượng"
                      error={error(ids.ingQty(row.id))}
                      className="ing-qty"
                    >
                      {(p) => (
                        <input
                          {...p}
                          type="text"
                          inputMode="decimal"
                          disabled={toTaste}
                          value={toTaste ? "" : row.quantity}
                          onChange={(e) =>
                            updateRow("ingredients", row.id, { quantity: e.target.value }, [
                              ids.ingQty(row.id),
                            ])
                          }
                        />
                      )}
                    </Field>
                    <Field
                      id={ids.ingUnit(row.id)}
                      label="Đơn vị"
                      error={error(ids.ingUnit(row.id))}
                      className="ing-unit"
                    >
                      {(p) => (
                        <select
                          {...p}
                          disabled={toTaste}
                          value={toTaste ? "" : row.unit}
                          onChange={(e) =>
                            updateRow("ingredients", row.id, { unit: e.target.value }, [
                              ids.ingUnit(row.id),
                            ])
                          }
                        >
                          <option value="">Chọn</option>
                          {UNITS.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                        </select>
                      )}
                    </Field>
                    <Field
                      id={ids.ingNote(row.id)}
                      label="Ghi chú"
                      error={error(ids.ingNote(row.id))}
                      className="ing-note"
                    >
                      {(p) => (
                        <input
                          {...p}
                          type="text"
                          maxLength={LIMITS.note}
                          value={row.note}
                          onChange={(e) =>
                            updateRow("ingredients", row.id, { note: e.target.value }, [
                              ids.ingNote(row.id),
                            ])
                          }
                        />
                      )}
                    </Field>
                    <label className="re-check">
                      <input
                        type="checkbox"
                        checked={toTaste}
                        onChange={(e) =>
                          updateRow(
                            "ingredients",
                            row.id,
                            { quantityType: e.target.checked ? "to-taste" : "exact" },
                            [ids.ingQty(row.id), ids.ingUnit(row.id)],
                          )
                        }
                      />
                      Vừa đủ (không cần số lượng)
                    </label>
                    <button
                      type="button"
                      className="mr-btn danger-outline re-remove"
                      aria-label={`Xóa nguyên liệu ${index + 1}`}
                      onClick={() => removeIngredient(row.id)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      <span>Xóa</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              id={ids.addIngredient}
              className="mr-btn re-add-btn"
              onClick={addIngredient}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Thêm nguyên liệu</span>
            </button>
          </section>

          <section className="re-card" aria-labelledby="re-steps">
            <h2 id="re-steps" className="re-card-title">
              <ListOrdered size={18} aria-hidden="true" />
              <span>
                Các bước làm{" "}
                <span className="re-req" aria-hidden="true">
                  *
                </span>
              </span>
            </h2>
            <ol className="re-rows">
              {form.steps.map((row, index) => (
                <li className="re-row re-step" key={row.id}>
                  <Field
                    id={ids.stepText(row.id)}
                    label={`Bước ${index + 1}`}
                    error={error(ids.stepText(row.id))}
                    className="step-text"
                    hint={`${row.text.length}/${LIMITS.stepText} ký tự`}
                  >
                    {(p) => (
                      <textarea
                        {...p}
                        rows={3}
                        maxLength={LIMITS.stepText}
                        value={row.text}
                        onChange={(e) =>
                          updateRow("steps", row.id, { text: e.target.value }, [
                            ids.stepText(row.id),
                          ])
                        }
                      />
                    )}
                  </Field>
                  <Field
                    id={ids.stepTimer(row.id)}
                    label="Hẹn giờ (phút)"
                    error={error(ids.stepTimer(row.id))}
                    className="step-timer"
                  >
                    {(p) => (
                      <input
                        {...p}
                        type="number"
                        inputMode="numeric"
                        min="0"
                        step="1"
                        value={row.timerMinutes}
                        onChange={(e) =>
                          updateRow("steps", row.id, { timerMinutes: e.target.value }, [
                            ids.stepTimer(row.id),
                          ])
                        }
                      />
                    )}
                  </Field>
                  <ImagePicker
                    inputId={ids.stepImage(row.id)}
                    label={`Ảnh bước ${index + 1}`}
                    image={row.image}
                    uploading={!!uploading[row.id]}
                    error={uploadErrors[row.id]}
                    onPick={(file) =>
                      pickImage(row.id, file, (url) => updateRow("steps", row.id, { image: url }))
                    }
                    onClear={() => updateRow("steps", row.id, { image: null })}
                  />
                  <div className="re-step-tools">
                    <button
                      type="button"
                      className="mr-btn"
                      disabled={index === 0}
                      aria-label={`Chuyển bước ${index + 1} lên trên`}
                      onClick={() => moveStep(row.id, -1)}
                    >
                      <ArrowUp size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="mr-btn"
                      disabled={index === form.steps.length - 1}
                      aria-label={`Chuyển bước ${index + 1} xuống dưới`}
                      onClick={() => moveStep(row.id, 1)}
                    >
                      <ArrowDown size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="mr-btn danger-outline"
                      aria-label={`Xóa bước ${index + 1}`}
                      onClick={() => removeStep(row.id)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      <span>Xóa</span>
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <button type="button" id={ids.addStep} className="mr-btn re-add-btn" onClick={addStep}>
              <Plus size={16} aria-hidden="true" />
              <span>Thêm bước</span>
            </button>
          </section>
        </fieldset>

        {cats.error && (
          <ErrorBanner onRetry={() => setCatsTry((n) => n + 1)}>
            Chưa tải được loại món: {cats.error}
          </ErrorBanner>
        )}

        <div className="re-bar">
          {readOnly ? (
            <Link className="mr-btn" to="/cong-thuc-cua-toi">
              Quay lại danh sách
            </Link>
          ) : (
            <>
              <button type="submit" className="mr-btn" disabled={!!busy || uploadingAny}>
                <Save size={15} aria-hidden="true" />
                <span>{busy === "draft" ? "Đang lưu…" : "Lưu nháp"}</span>
              </button>
              <button
                type="button"
                className="mr-btn primary"
                disabled={!!busy || uploadingAny}
                onClick={() => persist("submit")}
              >
                <Send size={15} aria-hidden="true" />
                <span>
                  {busy === "submit"
                    ? "Đang gửi…"
                    : isPublishedUpdate
                      ? "Gửi cập nhật chờ duyệt"
                      : "Gửi duyệt"}
                </span>
              </button>
              <Link className="mr-btn" to="/cong-thuc-cua-toi">
                Hủy
              </Link>
              <p className="re-hint">
                {uploadingAny
                  ? "Đang tải ảnh, vui lòng chờ xong rồi lưu."
                  : "Sau khi gửi duyệt, bạn chưa thể sửa cho đến khi quản trị viên xử lý."}
              </p>
            </>
          )}
        </div>
      </form>
    </section>
  );
}

function EditLoader({ id }) {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!OBJECT_ID.test(id)) {
      setState({ status: "error", code: 400, message: "Đường dẫn công thức không hợp lệ." });
      return undefined;
    }
    const loader = new globalThis.AbortController();
    setState({ status: "loading" });
    getMyRecipe(id, loader.signal)
      .then((recipe) => setState({ status: "ready", recipe }))
      .catch((error) => {
        if (!isAbort(error))
          setState({ status: "error", code: error.status, message: error.message });
      });
    return () => loader.abort();
  }, [id, attempt]);

  if (state.status === "loading") {
    return (
      <section className="wrap section">
        <LoadingState text="Đang tải công thức…" />
      </section>
    );
  }
  if (state.status === "error") {
    const text =
      state.code === 404
        ? "Không tìm thấy công thức này. Có thể món đã bị xóa."
        : state.code === 403
          ? "Bạn chỉ sửa được công thức do chính mình đăng."
          : state.message;
    const retryable = ![400, 403, 404].includes(state.code);
    return (
      <section className="wrap section re-page">
        <h1 className="mr-title">Không mở được công thức</h1>
        <ErrorBanner>{text}</ErrorBanner>
        <div className="re-bar">
          <Link className="btn" to="/cong-thuc-cua-toi">
            Về Công thức của tôi
          </Link>
          {retryable && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Thử lại
            </button>
          )}
        </div>
      </section>
    );
  }
  return <RecipeEditor recipe={state.recipe} />;
}

export function RecipeCreatePage() {
  return (
    <MemberGate title="Viết món mới">
      <RecipeEditor />
    </MemberGate>
  );
}

export function RecipeEditPage() {
  const { id } = useParams();
  return (
    <MemberGate title="Sửa công thức">
      <EditLoader key={id} id={id} />
    </MemberGate>
  );
}
