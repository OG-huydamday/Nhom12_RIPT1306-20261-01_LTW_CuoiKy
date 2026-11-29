import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MemberGate } from "./MemberGate";
import {
  deleteRecipe, isAbort, listMyRecipes, submitRecipe,
} from "./recipeWriteApi";
import {
  STATUS_LABELS, STATUS_ORDER, contentOf, formatDateTime, friendlySubmitError, recipeTitle,
} from "./recipeForm";
import "./myRecipes.css";

const PAGE_SIZE = 6;

const SECTION_HINTS = {
  draft: "Bản đang soạn. Chỉ mình bạn nhìn thấy cho đến khi gửi duyệt.",
  pending: "Đang đợi quản trị viên xem. Trong lúc này bạn chưa thể sửa hoặc xóa.",
  rejected: "Quản trị viên chưa duyệt. Đọc lý do, sửa lại rồi gửi duyệt lần nữa.",
  approved: "Đã hiển thị với mọi người trên trang Khám phá.",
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
    <div className="mr-thumb mr-thumb-empty" aria-hidden="true">Chưa có ảnh</div>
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
          <span className={`mr-badge ${status}`}>{STATUS_LABELS[status]}</span>
          {recipe.visibility === "hidden" && <span className="mr-badge hidden">Đang bị ẩn</span>}
        </div>
        {content?.summary && <p className="mr-summary">{content.summary}</p>}
        <p className="mr-meta">
          {minutes > 0 && <>{minutes} phút · </>}
          {content?.difficulty && <>{content.difficulty} · </>}
          Cập nhật {formatDateTime(recipe.updatedAt) || "gần đây"}
        </p>

        {status === "rejected" && (
          <p className="mr-reason" role="note">
            <strong>Lý do từ chối:</strong> {recipe.rejectReason || "Quản trị viên chưa ghi lý do."}
          </p>
        )}
        {publishedElsewhere && (
          <p className="mr-note">
            Bản đã duyệt trước đó vẫn đang hiển thị cho đến khi bản sửa này được duyệt.
          </p>
        )}
        {recipe.visibility === "hidden" && (
          <p className="mr-note">Quản trị viên đang ẩn món này khỏi trang công khai.</p>
        )}

        <div className="mr-actions">
          {status === "pending" ? (
            <>
              <Link className="mr-btn" to={editPath}>Xem lại</Link>
              <span className="mr-hint">Đang chờ duyệt nên chưa sửa hoặc xóa được.</span>
            </>
          ) : confirming ? (
            <>
              <span className="mr-confirm" role="alert">
                {status === "approved"
                  ? "Món đang công khai sẽ bị gỡ khỏi trang và không khôi phục được. Xóa “" + title + "”?"
                  : "Xóa “" + title + "”? Thao tác này không hoàn tác."}
              </span>
              <button type="button" className="mr-btn danger" disabled={busy === "delete"} onClick={remove}>
                {busy === "delete" ? "Đang xóa…" : "Xác nhận xóa"}
              </button>
              <button type="button" className="mr-btn" disabled={busy === "delete"} onClick={() => setConfirming(false)}>
                Hủy
              </button>
            </>
          ) : (
            <>
              <Link className="mr-btn" to={editPath}>Sửa</Link>
              {(status === "draft" || status === "rejected") && (
                <button type="button" className="mr-btn primary" disabled={!!busy} onClick={submit}>
                  {busy === "submit" ? "Đang gửi…" : status === "rejected" ? "Gửi duyệt lại" : "Gửi duyệt"}
                </button>
              )}
              {status === "approved" && recipe.visibility === "visible" && (
                <Link className="mr-btn" to={`/cong-thuc/${recipe.id}`}>Xem công khai</Link>
              )}
              <button type="button" className="mr-btn danger-outline" disabled={!!busy} onClick={() => { setError(""); setConfirming(true); }}>
                Xóa
              </button>
            </>
          )}
        </div>
        {error && (
          <p className="mr-error" role="alert">
            {error}{" "}
            {status !== "pending" && <Link className="mr-link" to={editPath}>Mở form để bổ sung</Link>}
          </p>
        )}
      </div>
    </li>
  );
}

function StatusSection({ status, reloadKey, onChanged, onNotice, onSettled }) {
  const list = useStatusList(status, reloadKey);
  const headingId = `mr-${status}`;

  useEffect(() => {
    if (!list.loading) onSettled(status, list.total, !!list.error);
  }, [list.loading, list.total, list.error, status, onSettled]);

  return (
    <section className="mr-section" aria-labelledby={headingId}>
      <div className="mr-section-head">
        <h2 id={headingId}>{STATUS_LABELS[status]}</h2>
        <span className="mr-count" aria-label={`${list.total} món`}>{list.total}</span>
      </div>
      <p className="mr-hint">{SECTION_HINTS[status]}</p>

      {list.loading && list.items.length === 0 && <p role="status">Đang tải…</p>}
      {list.error && (
        <p className="mr-error" role="alert">
          {list.error.message}{" "}
          {list.error.status === 401 && <Link className="mr-link" to="/dang-nhap" state={{ returnTo: "/cong-thuc-cua-toi" }}>Đăng nhập lại</Link>}
        </p>
      )}
      {!list.loading && !list.error && list.items.length === 0 && (
        <p className="mr-empty">Chưa có món nào ở mục này.</p>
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
          <button type="button" className="mr-btn" disabled={list.more.loading} onClick={list.loadMore}>
            {list.more.loading ? "Đang tải…" : `Xem thêm (${list.total - list.items.length})`}
          </button>
          {list.more.error && <span className="mr-error" role="alert">{list.more.error}</span>}
        </div>
      )}
    </section>
  );
}

function MyRecipes() {
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [reloadKey, setReloadKey] = useState(0);
  const [totals, setTotals] = useState({});

  useEffect(() => {
    if (location.state?.notice) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);
  const settled = useCallback((status, total, failed) => {
    setTotals((current) => (
      current[status]?.total === total && current[status]?.failed === failed
        ? current
        : { ...current, [status]: { total, failed } }
    ));
  }, []);
  const allLoaded = STATUS_ORDER.every((status) => totals[status]);
  const isEmpty = allLoaded && STATUS_ORDER.every((status) => totals[status].total === 0 && !totals[status].failed);

  return (
    <section className="wrap section mr-page">
      <div className="mr-top">
        <div>
          <div className="kicker"><i /> GÓC TÁC GIẢ</div>
          <h1 className="mr-title">Công thức của tôi</h1>
          <p className="mr-lead">Soạn nháp, gửi duyệt và theo dõi các món bạn đã đăng.</p>
        </div>
        <Link className="mr-btn primary" to="/cong-thuc/moi">+ Viết món mới</Link>
      </div>

      <p className="mr-notice" role="status" hidden={!notice}>{notice}</p>

      {isEmpty && (
        <p className="mr-empty big">
          Bạn chưa có công thức nào. Bắt đầu bằng một món quen thuộc trong bếp nhà bạn nhé.
        </p>
      )}

      {STATUS_ORDER.map((status) => (
        <StatusSection
          key={status}
          status={status}
          reloadKey={reloadKey}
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
