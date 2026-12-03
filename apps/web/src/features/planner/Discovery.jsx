import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Clock,
  ChefHat,
  Star,
  Heart,
  ArrowRight,
  Plus,
  Users,
  CalendarPlus,
  FileEdit,
  Utensils,
  UtensilsCrossed,
  ListChecks,
} from "lucide-react";
import { useAuth } from "../../p3/auth";
import { EmptyState, ErrorBanner, LoadingState } from "../../shared/UiState";
import { RecipeReviews } from "../reviews/RecipeReviews";
import { useResource, useDebounce, writeFavorite } from "./useRecipes";
import "./discovery.css";

const perPage = 6;
const emptyFilters = {
  q: "",
  ingredients: "",
  category: "",
  difficulty: "",
  maxTime: "",
};
function Status({ resource }) {
  if (resource.error) {
    return <ErrorBanner onRetry={resource.retry}>{resource.error.message}</ErrorBanner>;
  }
  if (resource.loading) return <LoadingState />;
  return null;
}
export function useFavorites() {
  const { session, loading: restoring } = useAuth();
  const location = useLocation(),
    navigate = useNavigate();
  const [revision, refresh] = useState(0),
    [busy, setBusy] = useState(null),
    [error, report] = useState("");
  const lock = useRef(false);
  const list = useResource(session ? "/me/favorites" : null, revision);
  const ids = new Set(list.data?.items.map((item) => item.id));
  function loginFor(id) {
    navigate("/dang-nhap", {
      state: { returnTo: location.pathname + location.search, saveId: id },
    });
  }
  async function toggle(id) {
    if (lock.current || restoring) return;
    if (!session || list.error?.status === 401) {
      loginFor(id);
      return;
    }
    lock.current = true;
    setBusy(id);
    report("");
    try {
      await writeFavorite(id, !ids.has(id));
      refresh((n) => n + 1);
    } catch (err) {
      if (err.status === 401) loginFor(id);
      else report(err.message);
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }
  return { ids, list, toggle, busy, error, session, restoring, loginFor };
}
function Save({ id, fav }) {
  const saved = fav.ids.has(id);
  return (
    <button
      className="save-recipe"
      aria-pressed={saved}
      disabled={
        fav.restoring ||
        fav.busy !== null ||
        fav.list.loading ||
        !!(fav.list.error && fav.list.error.status !== 401)
      }
      onClick={() => fav.toggle(id)}
    >
      <Heart size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
      <span>{fav.busy === id ? "Đang lưu…" : saved ? "Đã yêu thích" : "Lưu yêu thích"}</span>
    </button>
  );
}
function Cards({ items, fav, showMatch = false }) {
  return (
    <div className="discover-grid">
      {items.map((r) => (
        <article key={r.id} className="discover-card">
          <div className="card-media">
            {r.image ? (
              <img src={r.image} alt={r.title} loading="lazy" />
            ) : (
              <div className="recipe-thumb-placeholder" aria-hidden="true">
                <span>
                  <UtensilsCrossed size={24} aria-hidden="true" /> Hôm nay ăn gì
                </span>
                <small>Chưa có ảnh</small>
              </div>
            )}
            {r.category?.name && <span className="card-cat-float">{r.category.name}</span>}
          </div>
          <div>
            <small className="card-meta">
              <span>
                <Clock size={14} aria-hidden="true" />{" "}
                {r.totalMinutes ?? r.prepMinutes + r.cookMinutes} phút
              </span>
              <span>
                <ChefHat size={14} aria-hidden="true" /> {r.difficulty}
              </span>
              {r.ratingCount > 0 && (
                <span className="card-star">
                  <Star size={14} fill="currentColor" aria-hidden="true" /> {r.ratingAverage}
                </span>
              )}
            </small>
            <h3>
              <Link to={"/cong-thuc/" + r.id}>{r.title}</Link>
            </h3>
            <p className="card-summary">{r.summary}</p>
            {showMatch && (
              <p className="card-match">
                <strong>Khớp {r.matchedIngredients.length} nguyên liệu</strong> ·{" "}
                {r.matchedIngredients.join(", ")}
                <br />
                Còn thiếu: {r.missingIngredients.join(", ") || "Đã có đủ loại nguyên liệu"}
              </p>
            )}
            <div className="card-actions">
              <Link className="card-view-link" to={"/cong-thuc/" + r.id}>
                Xem công thức <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Save id={r.id} fav={fav} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
export function Discover() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || ""),
    [ingredient, setIngredient] = useState("");
  const selected = (params.get("ingredients") || "").split(",").filter(Boolean);
  const query = useDebounce(q.trim()),
    hint = useDebounce(ingredient.trim());
  const urlName = params.get("q") || "";
  const lastName = useRef(urlName);
  useEffect(() => {
    if (lastName.current !== urlName) {
      lastName.current = urlName;
      setQ(urlName);
    }
  }, [urlName]);
  function update(key, value) {
    const next = new globalThis.URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  }
  useEffect(() => {
    if (query === q.trim() && query !== urlName) {
      update("q", query);
    }
  }, [query]);
  const page = Math.max(1, Number(params.get("page")) || 1);
  const apiParams = new globalThis.URLSearchParams({
    page: String(page),
    limit: String(perPage),
  });
  for (const key of Object.keys(emptyFilters)) {
    const val = params.get(key);
    if (val) apiParams.set(key, val);
  }
  const recipes = useResource("/recipes?" + apiParams),
    categories = useResource("/categories");
  const suggestions = useResource(
    hint ? "/ingredients/suggestions?q=" + encodeURIComponent(hint) : null,
  );
  const fav = useFavorites();
  const [notice, setNotice] = useState("");
  function add(value) {
    const values = value
      .split(",")
      .map((v) => v.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " "))
      .filter(Boolean);
    const combined = [...new Set([...selected, ...values])];
    if (combined.length > 12 || combined.some((v) => v.length > 80)) {
      setNotice("Chọn tối đa 12 nguyên liệu, mỗi tên tối đa 80 ký tự.");
      return;
    }
    update("ingredients", combined.join(","));
    setIngredient("");
    setNotice("");
  }
  return (
    <section className="wrap section discovery" id="kham-pha">
      <div className="discover-head">
        <div>
          <h2>Khám phá món ngon</h2>
          <p>Tìm món theo tên hoặc thêm những nguyên liệu bạn đang có.</p>
        </div>
        <Link className="plan-action-btn" to="/cong-thuc/moi">
          <Plus size={16} aria-hidden="true" /> Viết món mới
        </Link>
      </div>
      {categories.data?.items.length > 0 && (
        <div className="cat-pills" role="group" aria-label="Lọc nhanh theo loại món">
          <button
            type="button"
            aria-pressed={!params.get("category")}
            onClick={() => update("category", "")}
          >
            Tất cả
          </button>
          {categories.data.items.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={params.get("category") === c.id}
              onClick={() => update("category", params.get("category") === c.id ? "" : c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}
      <div className="search-panel">
        <label>
          Tên món
          <input
            value={q}
            maxLength={120}
            placeholder="Ví dụ: trung chien"
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            add(ingredient);
          }}
        >
          <label>
            Nguyên liệu đang có
            <input
              value={ingredient}
              placeholder="Trứng, cà chua…"
              onChange={(e) => setIngredient(e.target.value)}
            />
          </label>
          <button disabled={!ingredient.trim()}>Thêm</button>
        </form>
        {ingredient.trim() && suggestions.data?.items.length > 0 && (
          <div className="chips">
            {suggestions.data.items
              .filter((v) => !selected.includes(v))
              .slice(0, 6)
              .map((v) => (
                <button key={v} onClick={() => add(v)}>
                  + {v}
                </button>
              ))}
          </div>
        )}
        {selected.length > 0 && (
          <div className="chips">
            {selected.map((v) => (
              <button
                key={v}
                aria-label={"Bỏ " + v}
                onClick={() => update("ingredients", selected.filter((n) => n !== v).join(","))}
              >
                {v} ×
              </button>
            ))}
          </div>
        )}
        {notice && <p role="alert">{notice}</p>}
        <div className="filters">
          <label>
            Loại món
            <select
              value={params.get("category") || ""}
              onChange={(e) => update("category", e.target.value)}
            >
              <option value="">Tất cả</option>
              {categories.data?.items.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Độ khó
            <select
              value={params.get("difficulty") || ""}
              onChange={(e) => update("difficulty", e.target.value)}
            >
              <option value="">Tất cả</option>
              {["Dễ", "Vừa", "Khó"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label>
            Tổng thời gian
            <select
              value={params.get("maxTime") || ""}
              onChange={(e) => update("maxTime", e.target.value)}
            >
              <option value="">Bất kỳ</option>
              {[15, 30, 45, 60].map((n) => (
                <option key={n} value={n}>
                  Tối đa {n} phút
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={() => {
              setQ("");
              setIngredient("");
              setNotice("");
              setParams({}, { replace: true });
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
        {categories.error && <Status resource={categories} />}
      </div>
      <Status resource={recipes} />
      {fav.list.error && fav.list.error.status !== 401 && <Status resource={fav.list} />}
      <ErrorBanner>{fav.error}</ErrorBanner>
      {recipes.data && (
        <>
          <p aria-live="polite">
            {recipes.data.total
              ? recipes.data.total + " món phù hợp"
              : "Chưa tìm thấy món. Hãy thử bỏ bớt bộ lọc hoặc đổi nguyên liệu."}
          </p>
          <Cards items={recipes.data.items} fav={fav} showMatch={!!selected.length} />
          {(page > 1 || recipes.data.total > perPage) && (
            <div className="pager">
              <button
                type="button"
                className="btn-secondary"
                disabled={page <= 1}
                onClick={() => update("page", String(page - 1))}
              >
                ← Trước
              </button>
              <span>Trang {page}</span>
              <button
                type="button"
                className="btn-secondary"
                disabled={page * perPage >= recipes.data.total}
                onClick={() => update("page", String(page + 1))}
              >
                Sau →
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
export function Favorites() {
  const fav = useFavorites();
  return (
    <section className="wrap section discovery">
      <h1>Món yêu thích</h1>
      {fav.restoring ? (
        <LoadingState text="Đang đọc tài khoản…" />
      ) : !fav.session || fav.list.error?.status === 401 ? (
        <EmptyState
          icon={Heart}
          title="Chưa mở bộ sưu tập"
          description="Đăng nhập để lưu lại những công thức bạn muốn nấu lại."
          action={
            <button type="button" className="btn" onClick={() => fav.loginFor(null)}>
              Đăng nhập ngay
            </button>
          }
        />
      ) : (
        <>
          <Status resource={fav.list} />
          <ErrorBanner>{fav.error}</ErrorBanner>
          {fav.list.data &&
            (fav.list.data.items.length ? (
              <Cards items={fav.list.data.items} fav={fav} />
            ) : (
              <EmptyState
                icon={Heart}
                title="Chưa có món yêu thích"
                description="Bạn chưa lưu món nào vào bộ sưu tập."
                action={
                  <Link className="btn" to="/kham-pha">
                    Khám phá món ngon <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                  </Link>
                }
              />
            ))}
        </>
      )}
    </section>
  );
}
function formatScaledQuantity(quantity, ratio) {
  const scaled = Number((quantity * ratio).toFixed(2));
  return Number.isFinite(scaled) ? scaled : quantity;
}

export function RecipePreview() {
  const { id } = useParams(),
    { session } = useAuth(),
    recipe = useResource("/recipes/" + encodeURIComponent(id)),
    fav = useFavorites(),
    r = recipe.data;
  const isOwner = Boolean(
    session?.user?.id && r?.author?.id && String(session.user.id) === String(r.author.id),
  );
  const [portions, setPortions] = useState(2);
  const [doneSteps, setDoneSteps] = useState([]);

  useEffect(() => {
    setDoneSteps([]);
  }, [id]);

  useEffect(() => {
    if (r?.servings) setPortions(r.servings);
  }, [id, r?.servings]);

  function changePortions(next) {
    const num = Math.max(1, Math.min(50, Number(next) || 1));
    setPortions(num);
  }

  function toggleStep(order) {
    setDoneSteps((prev) =>
      prev.includes(order) ? prev.filter((item) => item !== order) : [...prev, order],
    );
  }

  const baseServings = r?.servings || 1;
  const ratio = portions / baseServings;
  const totalMinutes = r ? (r.totalMinutes ?? (r.prepMinutes || 0) + (r.cookMinutes || 0)) : 0;
  const stepsCount = r?.steps?.length || 0;
  const doneCount = doneSteps.length;

  return (
    <section className="wrap section discovery recipe-preview">
      <Link to="/kham-pha">← Khám phá</Link>
      {recipe.loading && <LoadingState text="Đang tải công thức…" />}
      {recipe.error && (
        <div className="rp-missing" role="alert">
          <h1>Không mở được công thức</h1>
          <ErrorBanner onRetry={recipe.retry}>{recipe.error.message}</ErrorBanner>
          <div className="preview-actions">
            <Link className="btn" to="/kham-pha">
              ← Về trang Khám phá
            </Link>
          </div>
        </div>
      )}
      {r && (
        <>
          <div className="rp-head">
            <div className="rp-intro">
              <div className="rp-badges">
                {r.category?.name && <span className="rp-badge">{r.category.name}</span>}
                {r.difficulty && <span className="rp-badge">Độ khó: {r.difficulty}</span>}
              </div>
              <h1>{r.title}</h1>
              {r.summary && <p className="rp-summary">{r.summary}</p>}
              <p className="rp-meta">
                <span>
                  <Clock size={16} aria-hidden="true" /> {totalMinutes} phút
                </span>
                <span>
                  <Users size={16} aria-hidden="true" /> {r.servings} phần gốc
                </span>
                {r.author?.name && (
                  <span>
                    <ChefHat size={16} aria-hidden="true" /> {r.author.name}
                  </span>
                )}
                {r.ratingCount > 0 && (
                  <span className="card-star">
                    <Star size={16} fill="currentColor" aria-hidden="true" /> {r.ratingAverage} (
                    {r.ratingCount} đánh giá)
                  </span>
                )}
              </p>
              <div className="preview-actions">
                <Link className="plan-action-btn" to={"/thuc-don?mon=" + encodeURIComponent(id)}>
                  <CalendarPlus size={16} aria-hidden="true" /> Thêm vào thực đơn tuần
                </Link>
                <Save id={id} fav={fav} />
                {isOwner && (
                  <Link
                    className="plan-action-btn"
                    to={"/cong-thuc/" + encodeURIComponent(id) + "/sua"}
                  >
                    <FileEdit size={16} aria-hidden="true" /> Cập nhật công thức
                  </Link>
                )}
              </div>
              {fav.error && <p role="alert">{fav.error}</p>}
              {fav.list.error && fav.list.error.status !== 401 && <Status resource={fav.list} />}
            </div>

            {r.image ? (
              <img className="rp-cover" src={r.image} alt={r.title} />
            ) : (
              <div className="recipe-thumb-placeholder rp-cover-empty" aria-hidden="true">
                <span>
                  <UtensilsCrossed size={24} aria-hidden="true" /> Hôm nay ăn gì
                </span>
                <small>Chưa có ảnh</small>
              </div>
            )}
          </div>

          <div className="rp-columns">
            <div className="rp-panel">
              <div className="rp-panel-head">
                <h2>
                  <Utensils size={20} aria-hidden="true" /> Nguyên liệu
                </h2>
                <div className="rp-portion">
                  <label htmlFor="rp-portions-input">Khẩu phần:</label>
                  <div className="rp-stepper">
                    <button
                      type="button"
                      aria-label="Giảm khẩu phần"
                      disabled={portions <= 1}
                      onClick={() => changePortions(portions - 1)}
                    >
                      −
                    </button>
                    <input
                      id="rp-portions-input"
                      type="number"
                      min="1"
                      max="50"
                      value={portions}
                      onChange={(e) => changePortions(e.target.value)}
                    />
                    <button
                      type="button"
                      aria-label="Tăng khẩu phần"
                      disabled={portions >= 50}
                      onClick={() => changePortions(portions + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <ul className="rp-ingredients">
                {r.ingredients.map((i, n) => (
                  <li key={`${i.name}-${n}`}>
                    <span className="rp-ing-name">
                      {i.name}
                      {i.note && <small> ({i.note})</small>}
                    </span>
                    <strong className="rp-ing-qty">
                      {i.quantityType === "to-taste"
                        ? "vừa đủ"
                        : `${formatScaledQuantity(i.quantity, ratio)} ${i.unit}`}
                    </strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rp-panel">
              <div className="rp-panel-head">
                <h2>
                  <ListChecks size={20} aria-hidden="true" /> Cách làm
                </h2>
                {stepsCount > 0 && (
                  <span className="rp-progress" aria-live="polite">
                    {doneCount === stepsCount
                      ? "✓ Đã hoàn thành!"
                      : `Đã làm ${doneCount} / ${stepsCount} bước`}
                  </span>
                )}
              </div>
              <ol className="rp-steps">
                {r.steps.map((s) => {
                  const checked = doneSteps.includes(s.order);
                  return (
                    <li key={s.order} className={checked ? "done" : undefined}>
                      <label className="rp-step-label">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStep(s.order)}
                        />
                        <div>
                          <span className="rp-step-title">
                            Bước {s.order}
                            {s.timerMinutes > 0 && <small> · ⏱ {s.timerMinutes} phút</small>}
                          </span>
                          <p>{s.text}</p>
                          {s.image && <img src={s.image} alt={"Bước " + s.order} />}
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <RecipeReviews
            recipeId={id}
            initialAverage={r.ratingAverage}
            initialCount={r.ratingCount}
          />
        </>
      )}
    </section>
  );
}
