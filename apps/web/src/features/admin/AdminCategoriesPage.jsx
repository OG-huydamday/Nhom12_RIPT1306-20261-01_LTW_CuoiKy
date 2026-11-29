import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../p3/auth";
import { AdminShell, adminFetch } from "./AdminShell";
import "./adminCategories.css";

const DEFAULT_COLOR = "#d95d39";
const EMPTY_FORM = { name: "", icon: "", color: DEFAULT_COLOR };

export function AdminCategoriesPage() {
  const { session } = useAuth();
  const isAdmin = session?.user?.role === "admin";
  const nameRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const [confirmId, setConfirmId] = useState("");
  const [rowError, setRowError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    const controller = new globalThis.AbortController();
    setLoading(true);
    setListError("");
    adminFetch("/api/admin/categories", { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setItems(data.items || []);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== "AbortError") {
          setListError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [isAdmin, reloadTick]);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId("");
    setFormError("");
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({ name: item.name, icon: item.icon || "", color: item.color || DEFAULT_COLOR });
    setFormError("");
    setMessage("");
    setRowError("");
    setConfirmId("");
    if (nameRef.current) nameRef.current.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const name = form.name.trim();
    if (!name) {
      setFormError("Vui lòng nhập tên loại món.");
      return;
    }
    if (name.length > 60) {
      setFormError("Tên loại món tối đa 60 ký tự.");
      return;
    }
    setBusy(true);
    setFormError("");
    setMessage("");
    try {
      const body = { name, color: form.color };
      if (form.icon.trim()) body.icon = form.icon.trim();
      const saved = await adminFetch(
        editingId
          ? `/api/admin/categories/${encodeURIComponent(editingId)}`
          : "/api/admin/categories",
        { method: editingId ? "PUT" : "POST", body },
      );
      setMessage(
        editingId
          ? `Đã cập nhật loại món “${saved.name}”.`
          : `Đã thêm loại món “${saved.name}”.`,
      );
      resetForm();
      setReloadTick((n) => n + 1);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(item) {
    if (busy) return;
    setBusy(true);
    setRowError("");
    setMessage("");
    try {
      await adminFetch(`/api/admin/categories/${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      setMessage(`Đã xóa loại món “${item.name}”.`);
      setConfirmId("");
      if (editingId === item.id) resetForm();
      setReloadTick((n) => n + 1);
    } catch (err) {
      setRowError(err.message);
      setConfirmId("");
      setReloadTick((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell title="Quản lý Loại món">
      <form className="cat-form" onSubmit={handleSubmit} noValidate>
        <h2>{editingId ? "Sửa loại món" : "Thêm loại món"}</h2>
        <label className="cat-field">
          <span>Tên loại món</span>
          <input
            ref={nameRef}
            type="text"
            value={form.name}
            maxLength={60}
            placeholder="Ví dụ: Món chay"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="cat-field">
          <span>Biểu tượng (emoji)</span>
          <input
            type="text"
            value={form.icon}
            maxLength={16}
            placeholder="🍲"
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
          />
        </label>
        <label className="cat-field">
          <span>Màu</span>
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
          />
        </label>
        {formError && (
          <p role="alert" className="error cat-form-error">
            {formError}
          </p>
        )}
        <div className="cat-form-actions">
          <button type="submit" className="mod-btn-primary" disabled={busy}>
            {busy ? "Đang lưu…" : editingId ? "Lưu thay đổi" : "Thêm loại món"}
          </button>
          {editingId && (
            <button type="button" className="admin-btn" disabled={busy} onClick={resetForm}>
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      {message && (
        <p role="status" className="mod-success">
          {message}
        </p>
      )}
      {rowError && (
        <p role="alert" className="error">
          {rowError}
        </p>
      )}
      {loading && <p role="status">Đang tải danh sách loại món…</p>}
      {listError && (
        <p role="alert" className="error">
          {listError}{" "}
          <button type="button" className="admin-btn" onClick={() => setReloadTick((n) => n + 1)}>
            Thử lại
          </button>
        </p>
      )}
      {!loading && !listError && items.length === 0 && <p>Chưa có loại món nào.</p>}

      {items.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Loại món</th>
                <th>Mã</th>
                <th>Số món đang dùng</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className={editingId === item.id ? "mod-selected-row" : undefined}
                >
                  <td>
                    <span className="cat-name">
                      <span aria-hidden="true">{item.icon}</span>
                      <span>{item.name}</span>
                      <span
                        className="cat-swatch"
                        style={{ background: item.color }}
                        title={item.color}
                        aria-hidden="true"
                      />
                    </span>
                  </td>
                  <td>
                    <code>{item.slug}</code>
                  </td>
                  <td>{item.recipeCount}</td>
                  <td>
                    <div className="cat-row-actions">
                      <button
                        type="button"
                        className="admin-btn"
                        disabled={busy}
                        onClick={() => startEdit(item)}
                      >
                        Sửa
                      </button>
                      {confirmId === item.id ? (
                        <>
                          <button
                            type="button"
                            className="mod-btn-danger"
                            disabled={busy}
                            onClick={() => handleDelete(item)}
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            className="admin-btn"
                            disabled={busy}
                            onClick={() => setConfirmId("")}
                          >
                            Hủy
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="admin-btn"
                          disabled={busy || item.recipeCount > 0}
                          title={
                            item.recipeCount > 0
                              ? "Còn công thức đang chọn loại món này nên chưa thể xóa."
                              : undefined
                          }
                          onClick={() => {
                            setConfirmId(item.id);
                            setRowError("");
                            setMessage("");
                          }}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
