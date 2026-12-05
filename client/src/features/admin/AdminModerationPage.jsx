import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../p3/auth";
import { EmptyState, ErrorBanner, LoadingState, StatusAlert } from "../../shared/UiState";
import { AdminShell, adminFetch } from "./AdminShell";

const STATUS_LABELS = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Bị từ chối",
  draft: "Bản nháp",
};

function getVisibilityBadge(visibility, hasPublished) {
  if (visibility === "hidden") return { tone: "hidden", label: "Đã ẩn" };
  if (!hasPublished) return { tone: "draft", label: "Chưa công khai" };
  return { tone: "visible", label: "Đang hiện" };
}

function formatIngredient(item) {
  if (item.quantityType === "to-taste") {
    return item.note ? `${item.name}: vừa đủ (${item.note})` : `${item.name}: vừa đủ`;
  }
  const base = `${item.name}: ${item.quantity} ${item.unit}`;
  return item.note ? `${base} (${item.note})` : base;
}

function changedFieldsList(draft, published) {
  if (!draft || !published) return [];
  const changes = [];
  if ((draft.title || "") !== (published.title || "")) changes.push("Tên món");
  if ((draft.summary || "") !== (published.summary || "")) changes.push("Mô tả");
  if ((draft.image || null) !== (published.image || null)) changes.push("Ảnh bìa");
  if (String(draft.category?.id || "") !== String(published.category?.id || "")) {
    changes.push("Loại món");
  }
  if ((draft.difficulty || "") !== (published.difficulty || "")) changes.push("Độ khó");
  if (
    Number(draft.prepMinutes || 0) !== Number(published.prepMinutes || 0) ||
    Number(draft.cookMinutes || 0) !== Number(published.cookMinutes || 0)
  ) {
    changes.push("Thời gian");
  }
  if (Number(draft.servings || 0) !== Number(published.servings || 0)) changes.push("Khẩu phần");
  if (JSON.stringify(draft.ingredients || []) !== JSON.stringify(published.ingredients || [])) {
    changes.push("Nguyên liệu");
  }
  if (JSON.stringify(draft.steps || []) !== JSON.stringify(published.steps || [])) {
    changes.push("Các bước làm");
  }
  if (JSON.stringify(draft.tags || []) !== JSON.stringify(published.tags || [])) {
    changes.push("Thẻ");
  }
  return changes;
}

export function AdminModerationPage() {
  const { session } = useAuth();
  const isAdmin = session?.user?.role === "admin";

  const [statusFilter, setStatusFilter] = useState("pending");
  const [visibilityFilter, setVisibilityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [listData, setListData] = useState({ items: [], total: 0, limit: 24 });
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedId, setSelectedId] = useState("");
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [viewMode, setViewMode] = useState("draft");

  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [conflictError, setConflictError] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    const controller = new globalThis.AbortController();
    setListLoading(true);
    setListError("");

    const params = new globalThis.URLSearchParams({
      status: statusFilter,
      page: String(page),
      limit: "24",
    });
    if (visibilityFilter) params.set("visibility", visibilityFilter);

    adminFetch(`/api/admin/recipes?${params}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setListData(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== "AbortError") {
          setListError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setListLoading(false);
      });

    return () => controller.abort();
  }, [isAdmin, statusFilter, visibilityFilter, page, reloadTick]);

  useEffect(() => {
    if (!isAdmin || !selectedId) return;
    const controller = new globalThis.AbortController();
    setDetailLoading(true);
    setDetailError("");
    setActionError("");
    setConflictError(false);

    adminFetch(`/api/admin/recipes/${encodeURIComponent(selectedId)}`, {
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        setDetail(data);
        setViewMode(data.draft ? "draft" : "published");
        setShowRejectBox(false);
        setRejectReason("");
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== "AbortError") {
          setDetailError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false);
      });

    return () => controller.abort();
  }, [isAdmin, selectedId, reloadTick]);

  function openRecipe(id) {
    setActionMessage("");
    setActionError("");
    setConflictError(false);
    if (id === selectedId) {
      setReloadTick((n) => n + 1);
    } else {
      setSelectedId(id);
    }
  }

  async function handleReview(action) {
    if (!detail || actionBusy) return;
    setActionError("");
    setActionMessage("");
    setConflictError(false);

    let trimmedReason;
    if (action === "reject") {
      trimmedReason = rejectReason.trim();
      if (!trimmedReason) {
        setActionError("Cần nhập lý do từ chối trước khi gửi.");
        return;
      }
      if (trimmedReason.length > 500) {
        setActionError("Lý do từ chối tối đa 500 ký tự.");
        return;
      }
    }

    setActionBusy(true);
    try {
      const payload =
        action === "approve"
          ? { action: "approve", version: detail.draftVersion }
          : { action: "reject", version: detail.draftVersion, reason: trimmedReason };
      const updated = await adminFetch(
        `/api/admin/recipes/${encodeURIComponent(detail.id)}/review`,
        { method: "POST", body: payload },
      );
      setActionMessage(
        updated.moderationStatus === "approved"
          ? updated.isUpdate
            ? "Đã duyệt cập nhật công thức và đặt lại sao, đánh giá về ban đầu."
            : "Đã duyệt công khai công thức."
          : "Đã từ chối bản gửi duyệt và lưu lý do.",
      );
      setShowRejectBox(false);
      setRejectReason("");
      setReloadTick((n) => n + 1);
    } catch (err) {
      setActionError(err.message);
      setConflictError(err.status === 409);
    } finally {
      setActionBusy(false);
    }
  }

  async function handleVisibilityToggle() {
    if (!detail || actionBusy) return;
    const nextVisibility = detail.visibility === "visible" ? "hidden" : "visible";
    setActionBusy(true);
    setActionError("");
    setActionMessage("");
    setConflictError(false);
    try {
      const updated = await adminFetch(
        `/api/admin/recipes/${encodeURIComponent(detail.id)}/visibility`,
        { method: "PATCH", body: { visibility: nextVisibility } },
      );
      setDetail((prev) => (prev ? { ...prev, visibility: updated.visibility } : prev));
      setListData((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === updated.id ? { ...item, visibility: updated.visibility } : item,
        ),
      }));
      setActionMessage(
        updated.visibility === "hidden"
          ? "Đã ẩn công thức khỏi trang công khai."
          : "Đã hiện lại công thức trên trang công khai.",
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setActionBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil((listData.total || 0) / (listData.limit || 24)));
  const shownContent =
    viewMode === "published"
      ? detail?.published || detail?.draft
      : detail?.draft || detail?.published;

  return (
    <AdminShell title="Duyệt & Quản lý Công thức">
      <div className="admin-toolbar">
        <label>
          <span>Trạng thái duyệt:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Bị từ chối</option>
            <option value="draft">Bản nháp</option>
          </select>
        </label>

        <label>
          <span>Hiển thị:</span>
          <select
            value={visibilityFilter}
            onChange={(e) => {
              setVisibilityFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả</option>
            <option value="visible">Đang hiện</option>
            <option value="hidden">Đã ẩn</option>
          </select>
        </label>

        <button type="button" className="admin-btn" onClick={() => setReloadTick((n) => n + 1)}>
          Làm mới
        </button>
      </div>

      {listLoading && <LoadingState text="Đang tải danh sách công thức…" />}
      {listError && (
        <ErrorBanner onRetry={() => setReloadTick((n) => n + 1)}>{listError}</ErrorBanner>
      )}

      <div className="mod-layout">
        {!listLoading && listData.items.length === 0 && (
          <EmptyState description="Không có công thức nào phù hợp bộ lọc." />
        )}

        {!listLoading && listData.items.length > 0 && (
          <div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Công thức</th>
                    <th>Tác giả</th>
                    <th>Trạng thái</th>
                    <th>Phân loại</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {listData.items.map((item) => {
                    const visBadge = getVisibilityBadge(item.visibility, item.hasPublished);
                    return (
                      <tr
                        key={item.id}
                        className={selectedId === item.id ? "mod-selected-row" : undefined}
                      >
                        <td>
                          <strong>{item.title}</strong>
                          {item.summary && <p className="mod-meta">{item.summary}</p>}
                          {item.rejectReason && (
                            <p className="mod-meta">Lý do từ chối: {item.rejectReason}</p>
                          )}
                        </td>
                        <td>
                          <strong>{item.author?.name || "Thành viên"}</strong>
                          <br />
                          <small>{item.author?.email || "—"}</small>
                        </td>
                        <td>
                          <div className="mod-badges">
                            <span className={`ui-status ${item.moderationStatus}`}>
                              {STATUS_LABELS[item.moderationStatus] || item.moderationStatus}
                            </span>
                            {item.hasPublished && item.moderationStatus !== "approved" && (
                              <span className="mod-update-pill">Yêu cầu cập nhật</span>
                            )}
                            <span className={`ui-status ${visBadge.tone}`}>{visBadge.label}</span>
                          </div>
                        </td>
                        <td>
                          {item.hasPublished ? "Cập nhật món đã có" : "Bài đăng mới"}
                          {item.hasPublished && (
                            <>
                              <br />
                              <small>Đang hiển thị bản cũ</small>
                            </>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-btn"
                            onClick={() => openRecipe(item.id)}
                          >
                            {item.moderationStatus === "pending" ? "Xem & duyệt" : "Chi tiết"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="mod-pager">
                <button
                  type="button"
                  className="admin-btn"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← Trang trước
                </button>
                <span>
                  Trang {page} / {totalPages} ({listData.total} món)
                </span>
                <button
                  type="button"
                  className="admin-btn"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Trang sau →
                </button>
              </div>
            )}
          </div>
        )}

        {detailLoading && <LoadingState text="Đang tải chi tiết công thức…" />}
        <ErrorBanner>{detailError}</ErrorBanner>

        {!detailLoading && detail && (
          <article className="mod-detail" aria-label="Chi tiết kiểm duyệt công thức">
            <div className="mod-detail-head">
              <div>
                <h2>{shownContent?.title || "Chưa có tiêu đề"}</h2>
                <p className="mod-meta">
                  Tác giả: {detail.author?.name || "Thành viên"} ({detail.author?.email || "—"})
                  {detail.published ? " · Đang có bản công khai" : " · Bài đăng mới"}
                </p>
              </div>
              <div className="mod-badges">
                <span className={`ui-status ${detail.moderationStatus}`}>
                  {STATUS_LABELS[detail.moderationStatus] || detail.moderationStatus}
                </span>
                {(() => {
                  const detailVis = getVisibilityBadge(
                    detail.visibility,
                    Boolean(detail.published),
                  );
                  return <span className={`ui-status ${detailVis.tone}`}>{detailVis.label}</span>;
                })()}
              </div>
            </div>

            {detail.draft &&
              detail.published &&
              (() => {
                const changed = changedFieldsList(detail.draft, detail.published);
                return (
                  <>
                    <StatusAlert tone="warn">
                      Đây là yêu cầu cập nhật cho món đã công khai. Duyệt bản mới sẽ thay thế nội
                      dung hiện tại, đặt lại điểm sao và xóa đánh giá/bình luận cũ về ban đầu (món
                      đã lưu trong sổ tay Yêu thích và Thực đơn của người dùng vẫn giữ nguyên).
                    </StatusAlert>
                    <div className="mod-diff-box">
                      <strong>Mục thay đổi so với bản công khai:</strong>{" "}
                      {changed.length > 0 ? (
                        <span className="mod-diff-tags">
                          {changed.map((label) => (
                            <span key={label} className="mod-diff-tag">
                              {label}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span>Chưa thấy khác biệt nội dung giữa hai phiên bản.</span>
                      )}
                    </div>
                  </>
                );
              })()}

            {detail.rejectReason && (
              <p className="mod-meta">
                <strong>Lý do từ chối gần nhất:</strong> {detail.rejectReason}
              </p>
            )}

            <StatusAlert tone="success">{actionMessage}</StatusAlert>

            {actionError && (
              <ErrorBanner
                onRetry={conflictError ? () => setReloadTick((n) => n + 1) : undefined}
                retryLabel="Tải lại bản mới"
              >
                {actionError}
              </ErrorBanner>
            )}

            {detail.draft && detail.published && (
              <div className="mod-content-tabs" role="group" aria-label="Chọn bản xem">
                <button
                  type="button"
                  aria-pressed={viewMode === "draft"}
                  onClick={() => setViewMode("draft")}
                >
                  Bản cập nhật chờ duyệt
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "published"}
                  onClick={() => setViewMode("published")}
                >
                  Bản đang công khai
                </button>
              </div>
            )}

            {shownContent && (
              <>
                {shownContent.image && (
                  <img className="mod-cover" src={shownContent.image} alt={shownContent.title} />
                )}
                {shownContent.summary && <p>{shownContent.summary}</p>}
                <ul className="mod-specs">
                  <li>Loại món: {shownContent.category?.name || "Chưa chọn"}</li>
                  <li>Độ khó: {shownContent.difficulty || "—"}</li>
                  <li>Khẩu phần: {shownContent.servings ?? "—"}</li>
                  <li>Thời gian: {shownContent.totalMinutes || 0} phút</li>
                </ul>

                <div className="mod-columns">
                  <section>
                    <h3>Nguyên liệu ({shownContent.ingredients?.length || 0})</h3>
                    {shownContent.ingredients?.length ? (
                      <ul>
                        {shownContent.ingredients.map((item, idx) => (
                          <li key={`${item.name}-${idx}`}>{formatIngredient(item)}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mod-meta">Chưa có nguyên liệu.</p>
                    )}
                  </section>

                  <section>
                    <h3>Các bước ({shownContent.steps?.length || 0})</h3>
                    {shownContent.steps?.length ? (
                      <ol>
                        {shownContent.steps.map((step) => (
                          <li key={step.order}>
                            <span>{step.text}</span>
                            {step.timerMinutes > 0 && <small> ({step.timerMinutes} phút)</small>}
                            {step.image && (
                              <img
                                className="mod-step-img"
                                src={step.image}
                                alt={`Bước ${step.order}`}
                              />
                            )}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mod-meta">Chưa có bước thực hiện.</p>
                    )}
                  </section>
                </div>
              </>
            )}

            <div className="mod-actions">
              <div className="mod-action-row">
                {detail.moderationStatus === "pending" && (
                  <>
                    <button
                      type="button"
                      className="mod-btn-primary"
                      disabled={actionBusy}
                      onClick={() => handleReview("approve")}
                    >
                      {actionBusy
                        ? "Đang xử lý…"
                        : detail.published
                          ? "Duyệt bản cập nhật"
                          : "Duyệt công khai"}
                    </button>
                    <button
                      type="button"
                      className="mod-btn-danger"
                      disabled={actionBusy}
                      onClick={() => {
                        setShowRejectBox((v) => !v);
                        setActionError("");
                      }}
                    >
                      Từ chối…
                    </button>
                  </>
                )}

                {(Boolean(detail.published) || detail.visibility === "hidden") && (
                  <button
                    type="button"
                    className="admin-btn"
                    disabled={actionBusy}
                    onClick={handleVisibilityToggle}
                  >
                    {detail.visibility === "visible" ? "Ẩn khỏi công khai" : "Hiện lại công khai"}
                  </button>
                )}

                {detail.published && detail.visibility === "visible" && (
                  <Link className="admin-btn" to={`/cong-thuc/${detail.id}`}>
                    Xem trang công khai →
                  </Link>
                )}
              </div>

              {detail.moderationStatus === "pending" && showRejectBox && (
                <div className="mod-reject-box">
                  <label htmlFor="reject-reason-input">
                    Lý do từ chối (gửi về tác giả, tối đa 500 ký tự):
                  </label>
                  <textarea
                    id="reject-reason-input"
                    rows={3}
                    maxLength={500}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Ví dụ: Ảnh chưa rõ món ăn hoặc thiếu định lượng nguyên liệu."
                  />
                  <div className="mod-action-row">
                    <button
                      type="button"
                      className="mod-btn-danger"
                      disabled={actionBusy}
                      onClick={() => handleReview("reject")}
                    >
                      {actionBusy ? "Đang gửi…" : "Xác nhận từ chối"}
                    </button>
                    <button
                      type="button"
                      className="admin-btn"
                      disabled={actionBusy}
                      onClick={() => setShowRejectBox(false)}
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </AdminShell>
  );
}
