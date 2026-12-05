import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileEdit,
  Heart,
  Plus,
  Search,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "../../p3/auth";
import { EmptyState, ErrorBanner, LoadingState, StatusAlert } from "../../shared/UiState";
import { MemberGate } from "./MemberGate";
import { deleteRecipe, isAbort, listMyRecipes, submitRecipe } from "./recipeWriteApi";
import {
  STATUS_LABELS,
  STATUS_ORDER,
  contentOf,
  formatDateTime,
  friendlySubmitError,
  recipeTitle,
} from "./recipeForm";
import "./myRecipes.css";

const PAGE_SIZE = 6;

const SECTION_HINTS = {
  draft: "Bản đang soạn. Chỉ mình bạn nhìn thấy cho đến khi gửi duyệt.",
  pending: "Đang đợi quản trị viên xem. Trong lúc này bạn chưa thể sửa hoặc xóa.",
  rejected: "Quản trị viên chưa duyệt. Đọc lý do, sửa lại rồi gửi duyệt lần nữa.",
  approved: "Đã hiển thị với mọi người trên trang Khám phá.",
};

const STATUS_ICONS = {
  draft: FileEdit,
  pending: Clock,
  rejected: AlertCircle,
  approved: CheckCircle2,
};

function useStatusList(status, reloadKey) {
  const [state, setState] = useState({ items: [], total: 0, page: 0, loading: true, error: null });
  const [more, setMore] = useState({ loading: false, error: "" });
  const token = useRef(0);

  useEffect(() => {
    const controller = new globalThis.AbortController();
    const mine = ++token.current;
    setState((current) => ({ ...current, loading: true, error: null }));
    listMyRecipes({ status, page: 1, limit: PAGE_SIZE, signal: controller.signal })
      .then((data) => {
        if (mine === token.current) {
          setState({ items: data.items, total: data.total, page: 1, loading: false, error: null });
        }
      })
      .catch((error) => {
        if (!isAbort(error) && mine === token.current) {
          setState((current) => ({ ...current, loading: false, error }));
        }
      });
    return () => controller.abort();
  }, [status, reloadKey]);

  const loadMore = useCallback(async () => {
    const mine = token.current;
    setMore({ loading: true, error: "" });
    try {
      const data = await listMyRecipes({ status, page: state.page + 1, limit: PAGE_SIZE });
      if (mine !== token.current) return;
      setState((current) => {
        const known = new Set(current.items.map((item) => item.id));
        return {
          ...current,
          items: [...current.items, ...data.items.filter((item) => !known.has(item.id))],
          total: data.total,
          page: data.page,
        };
      });
      setMore({ loading: false, error: "" });
    } catch (error) {
      setMore({ loading: false, error: error.message });
    }
  }, [status, state.page]);

  return { ...state, more, loadMore };
}

function Thumb({ recipe }) {
  const image = contentOf(recipe)?.image;
  return image ? (
    <img className="mr-thumb" src={image} alt="" loading="lazy" />
  ) : (
    <div className="mr-thumb mr-thumb-empty" aria-hidden="true">
      Chưa có ảnh
    </div>
  );
}

function RecipeCard({ recipe, onChanged, onNotice }) {
  const [busy, setBusy] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const content = contentOf(recipe);
  const status = recipe.moderationStatus;
  const title = recipeTitle(recipe);
  const editPath = `/cong-thuc/${recipe.id}/sua`;
  const minutes = (content?.prepMinutes ?? 0) + (content?.cookMinutes ?? 0);
  const publishedElsewhere = status !== "approved" && recipe.published;

  async function submit() {
    if (busy) return;
    setBusy("submit");
    setError("");
    try {
      await submitRecipe(recipe.id);
      onNotice(`Đã gửi “${title}” chờ duyệt.`);
      onChanged();
    } catch (err) {
      setError(friendlySubmitError(err.message));
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (busy) return;
    setBusy("delete");
    setError("");
    try {
      await deleteRecipe(recipe.id);
      onNotice(`Đã xóa “${title}”.`);
      onChanged();
    } catch (err) {
      setError(err.message);
      setConfirming(false);
    } finally {
      setBusy("");
    }
  }

  return (
    <li className="mr-card">
      <Thumb recipe={recipe} />
      <div className="mr-body">
        <div className="mr-headline">
          <h3>{title}</h3>
          <span className={`ui-status ${status}`}>
            {(() => {
              const BadgeIcon = STATUS_ICONS[status] || FileEdit;
              return <BadgeIcon size={15} strokeWidth={2} aria-hidden="true" />;
            })()}
            <span>{STATUS_LABELS[status]}</span>
          </span>
          {recipe.visibility === "hidden" && (
            <span className="ui-status hidden">
              <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
              <span>Đang bị ẩn</span>
            </span>
          )}
        </div>
        {content?.summary && <p className="mr-summary">{content.summary}</p>}
        <p className="mr-meta">
          {minutes > 0 && (
            <span className="meta">
              <Clock size={16} strokeWidth={2} aria-hidden="true" />
              {minutes} phút
            </span>
          )}
          {content?.difficulty && <span>· {content.difficulty}</span>}
          <span>· Cập nhật {formatDateTime(recipe.updatedAt) || "gần đây"}</span>
        </p>

        {status === "rejected" && (
          <p className="mr-reason" role="note">
            <strong>Lý do từ chối:</strong> {recipe.rejectReason || "Quản trị viên chưa ghi lý do."}
          </p>
        )}
        {publishedElsewhere && (
          <p className="mr-note">
            Bản đã duyệt trước đó vẫn hiển thị và giữ nguyên trong sổ tay của người dùng. Khi bản
            cập nhật được quản trị viên duyệt, nội dung mới sẽ thay thế, điểm sao và đánh giá cũ sẽ
            đặt lại về 0.
          </p>
        )}
        {recipe.visibility === "hidden" && (
          <p className="mr-note">Quản trị viên đang ẩn món này khỏi trang công khai.</p>
        )}

        <div className="mr-actions">
          {status === "pending" ? (
            <>
              <Link className="mr-btn" to={editPath}>
                Xem lại
              </Link>
              <span className="mr-hint">
                {recipe.published
                  ? "Bản cập nhật đang chờ quản trị viên duyệt nên chưa thể sửa tiếp."
                  : "Đang chờ duyệt nên chưa sửa hoặc xóa được."}
              </span>
            </>
          ) : confirming ? (
            <>
              <span className="mr-confirm" role="alert">
                {status === "approved"
                  ? "Món đang công khai sẽ bị gỡ khỏi trang và không khôi phục được. Xóa “" +
                    title +
                    "”?"
                  : "Xóa “" + title + "”? Thao tác này không hoàn tác."}
              </span>
              <button
                type="button"
                className="mr-btn danger"
                disabled={busy === "delete"}
                onClick={remove}
              >
                {busy === "delete" ? "Đang xóa…" : "Xác nhận xóa"}
              </button>
              <button
                type="button"
                className="mr-btn"
                disabled={busy === "delete"}
                onClick={() => setConfirming(false)}
              >
                Hủy
              </button>
            </>
          ) : (
            <>
              <Link className="mr-btn" to={editPath}>
                {status === "approved" ? "Cập nhật công thức" : "Sửa"}
              </Link>
              {(status === "draft" || status === "rejected") && (
                <button type="button" className="mr-btn primary" disabled={!!busy} onClick={submit}>
                  {busy === "submit"
                    ? "Đang gửi…"
                    : recipe.published
                      ? status === "rejected"
                        ? "Gửi lại cập nhật"
                        : "Gửi cập nhật chờ duyệt"
                      : status === "rejected"
                        ? "Gửi duyệt lại"
                        : "Gửi duyệt"}
                </button>
              )}
              {status === "approved" && recipe.visibility === "visible" && (
                <Link className="mr-btn" to={`/cong-thuc/${recipe.id}`}>
                  Xem công khai
                </Link>
              )}
              <button
                type="button"
                className="mr-btn danger-outline"
                disabled={!!busy}
                onClick={() => {
                  setError("");
                  setConfirming(true);
                }}
              >
                Xóa
              </button>
            </>
          )}
        </div>
        {error && (
          <ErrorBanner>
            {error}{" "}
            {status !== "pending" && (
              <Link className="mr-link" to={editPath}>
                Mở form để bổ sung
              </Link>
            )}
          </ErrorBanner>
        )}
      </div>
    </li>
  );
}

function StatusSection({ status, reloadKey, hidden, onChanged, onNotice, onSettled }) {
  const list = useStatusList(status, reloadKey);
  const headingId = `mr-${status}`;

  useEffect(() => {
    if (!list.loading) onSettled(status, list.total, !!list.error);
  }, [list.loading, list.total, list.error, status, onSettled]);

  return (
    <section className="mr-section" aria-labelledby={headingId} hidden={hidden}>
      <div className="mr-section-head">
        <h2 id={headingId}>{STATUS_LABELS[status]}</h2>
        <span className="mr-count" aria-label={`${list.total} món`}>
          {list.total}
        </span>
      </div>
      <p className="mr-hint">{SECTION_HINTS[status]}</p>

      {list.loading && list.items.length === 0 && <LoadingState />}
      {list.error && (
        <ErrorBanner>
          {list.error.message}{" "}
          {list.error.status === 401 && (
            <Link className="mr-link" to="/dang-nhap" state={{ returnTo: "/cong-thuc-cua-toi" }}>
              Đăng nhập lại
            </Link>
          )}
        </ErrorBanner>
      )}
      {!list.loading && !list.error && list.items.length === 0 && (
        <EmptyState description="Chưa có món nào ở mục này." />
      )}
      {list.items.length > 0 && (
        <ul className="mr-list">
          {list.items.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onChanged={onChanged} onNotice={onNotice} />
          ))}
        </ul>
      )}
      {list.items.length < list.total && (
        <div className="mr-more">
          <button
            type="button"
            className="btn-secondary"
            disabled={list.more.loading}
            onClick={list.loadMore}
          >
            {list.more.loading ? "Đang tải…" : `Xem thêm (${list.total - list.items.length})`}
          </button>
          {list.more.error && <ErrorBanner>{list.more.error}</ErrorBanner>}
        </div>
      )}
    </section>
  );
}

function MyRecipes() {
  const { session } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const listRef = useRef(null);
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [reloadKey, setReloadKey] = useState(0);
  const [totals, setTotals] = useState({});
  const [activeTab, setActiveTab] = useState("all");

  function showAllRecipes() {
    setActiveTab("all");
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  useEffect(() => {
    if (location.state?.notice) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const settled = useCallback((status, total, failed) => {
    setTotals((current) =>
      current[status]?.total === total && current[status]?.failed === failed
        ? current
        : { ...current, [status]: { total, failed } },
    );
  }, []);

  const allLoaded = STATUS_ORDER.every((status) => totals[status]);
  const totalRecipes = STATUS_ORDER.reduce((sum, status) => sum + (totals[status]?.total || 0), 0);
  const isEmpty =
    allLoaded && totalRecipes === 0 && STATUS_ORDER.every((status) => !totals[status].failed);
  const displayName = session?.user?.name || "Thành viên";
  const initial = displayName.trim().charAt(0).toUpperCase() || "B";

  return (
    <section className="wrap section mr-page">
      <div className="mr-profile-banner on-tomato">
        <div className="mr-profile-main">
          <div className="mr-avatar" aria-hidden="true">
            {initial}
          </div>
          <div>
            <h1 className="mr-profile-name">{displayName}</h1>
            <div className="mr-profile-meta">
              <span className="mr-role-pill">
                {session?.user?.role === "admin" ? "Quản trị viên" : "Thành viên bếp"}
              </span>
              {session?.user?.email && <span>{session.user.email}</span>}
              <span>· {totalRecipes} công thức</span>
            </div>
          </div>
        </div>
        <Link className="btn" to="/cong-thuc/moi">
          <Plus size={18} strokeWidth={2} aria-hidden="true" /> Viết món mới
        </Link>
      </div>

      <div className="mr-hub-card">
        <div className="mr-hub-head">
          <h2>Công thức của tôi</h2>
          <button
            type="button"
            className={`mr-all-toggle${activeTab === "all" ? " is-active" : ""}`}
            onClick={showAllRecipes}
          >
            Xem tất cả ({totalRecipes}) <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
        <div className="mr-status-bar" role="tablist" aria-label="Lọc theo trạng thái công thức">
          {STATUS_ORDER.map((status) => {
            const StatusIcon = STATUS_ICONS[status];
            const count = totals[status]?.total ?? 0;
            const selected = activeTab === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`mr-status-tile${selected ? " is-active" : ""}`}
                onClick={() => setActiveTab((prev) => (prev === status ? "all" : status))}
              >
                <span className="mr-status-icon-wrap">
                  <StatusIcon size={22} aria-hidden="true" />
                  {count > 0 && <span className="mr-status-pill">{count}</span>}
                </span>
                <span className="mr-status-label">{STATUS_LABELS[status]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mr-hub-card">
        <div className="mr-hub-head">
          <h2>Tiện ích của tôi</h2>
        </div>
        <div className="mr-utils-grid">
          <Link className="mr-util-item" to="/yeu-thich">
            <Heart size={20} aria-hidden="true" />
            <strong>Món yêu thích</strong>
            <small>Bộ sưu tập đã lưu</small>
          </Link>
          <Link className="mr-util-item" to="/thuc-don">
            <CalendarDays size={20} aria-hidden="true" />
            <strong>Thực đơn tuần</strong>
            <small>Xếp bữa &amp; đi chợ</small>
          </Link>
          <Link className="mr-util-item" to="/kham-pha">
            <Search size={20} aria-hidden="true" />
            <strong>Khám phá món</strong>
            <small>Tìm theo nguyên liệu</small>
          </Link>
          <Link className="mr-util-item" to="/cong-thuc/moi">
            <UtensilsCrossed size={20} aria-hidden="true" />
            <strong>Chia sẻ công thức</strong>
            <small>Đăng món nhà làm</small>
          </Link>
          {session?.user?.role === "admin" && (
            <Link className="mr-util-item" to="/quan-tri/cong-thuc">
              <ShieldCheck size={20} aria-hidden="true" />
              <strong>Quản trị hệ thống</strong>
              <small>Duyệt bài &amp; danh mục</small>
            </Link>
          )}
        </div>
      </div>

      <div ref={listRef} className="mr-list-anchor" />

      <StatusAlert tone="success">{notice}</StatusAlert>

      {isEmpty && activeTab === "all" && (
        <EmptyState
          description="Bạn chưa có công thức nào. Bắt đầu bằng một món quen thuộc trong bếp nhà bạn nhé."
          action={
            <Link className="btn" to="/cong-thuc/moi">
              <Plus size={18} strokeWidth={2} aria-hidden="true" /> Viết món đầu tiên
            </Link>
          }
        />
      )}

      {STATUS_ORDER.map((status) => (
        <StatusSection
          key={status}
          status={status}
          reloadKey={reloadKey}
          hidden={activeTab !== "all" && activeTab !== status}
          onChanged={reload}
          onNotice={setNotice}
          onSettled={settled}
        />
      ))}
    </section>
  );
}

export function MyRecipesPage() {
  return (
    <MemberGate title="Công thức của tôi">
      <MyRecipes />
    </MemberGate>
  );
}
