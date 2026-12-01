import React, { useEffect, useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Moon,
  Plus,
  RefreshCw,
  Save,
  ShoppingBasket,
  Sun,
  Sunrise,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../p3/auth";
import { EmptyState, ErrorBanner, LoadingState, StatusAlert } from "../../shared/UiState";
import { request, useResource, useDebounce } from "./useRecipes";
import { actions, createMenuStore, monday, shopping } from "./weekStore";
import "./weekly.css";
const days = [
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
  "Chủ nhật",
];
const slots = { breakfast: "Sáng", lunch: "Trưa", dinner: "Tối" };
const slotIcons = {
  breakfast: Sunrise,
  lunch: Sun,
  dinner: Moon,
};

function PickRecipe({ add, close }) {
  const [q, setQ] = useState(""),
    [page, setPage] = useState(1);
  const term = useDebounce(q.trim());
  const result = useResource(
    "/recipes?limit=6&page=" + page + "&q=" + encodeURIComponent(term),
  );
  const [cached, setCached] = useState(null);

  useEffect(() => {
    if (result.data) setCached(result.data);
  }, [result.data]);

  const listData = result.data ?? cached;
  const totalPages = listData ? Math.max(1, Math.ceil(listData.total / 6)) : 1;

  return (
    <section className="week-picker" aria-busy={result.loading}>
      <div className="week-picker-head">
        <h3>Chọn món cho bữa</h3>
        <button
          type="button"
          className="week-picker-close"
          onClick={close}
        >
          Đóng
        </button>
      </div>
      <label>
        Tìm tên món{" "}
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </label>
      {!listData && result.loading && <p className="muted-copy">Đang tìm món…</p>}
      {result.error && (
        <ErrorBanner onRetry={result.retry}>{result.error.message}</ErrorBanner>
      )}
      {listData && (
        <>
          <ul className={result.loading ? "is-updating" : undefined}>
            {listData.items.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => add(r.id)}>
                  {r.title}
                </button>
              </li>
            ))}
          </ul>
          {!listData.total && <p className="muted-copy">Chưa có món phù hợp.</p>}
          <div className="week-picker-pager">
            <button
              type="button"
              className="week-picker-nav"
              aria-label="Trang trước"
              disabled={page <= 1 || result.loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
            </button>
            <span className="week-picker-page">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className="week-picker-nav"
              aria-label="Trang sau"
              disabled={page * 6 >= listData.total || result.loading}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
function Checklist({ rows, skipped }) {
  const [checked, mark] = useState({});
  const checkedCount = rows.filter((row) => checked[row.key]).length;
  return (
    <section className="week-shopping">
      <div className="week-shopping-head">
        <h2>
          <ShoppingBasket size={24} strokeWidth={2} aria-hidden="true" />
          Danh sách đi chợ
        </h2>
        {rows.length > 0 && (
          <span className="week-shopping-count">
            Đã chọn {checkedCount}/{rows.length} nguyên liệu
          </span>
        )}
      </div>
      {skipped > 0 && (
        <p role="status" className="week-skip-note">
          Đã bỏ qua {skipped} lượt món bị ẩn hoặc xóa.
        </p>
      )}
      {!rows.length && (
        <p className="muted-copy">
          Thêm món vào thực đơn để xem nguyên liệu cần mua.
        </p>
      )}
      <div className="week-shopping-list">
        {rows.map((row) => (
          <label key={row.key} className={checked[row.key] ? "is-checked" : ""}>
            <input
              type="checkbox"
              checked={!!checked[row.key]}
              onChange={() => mark({ ...checked, [row.key]: !checked[row.key] })}
            />
            <span>
              <strong>{row.name}</strong> ·{" "}
              {row.unit === null
                ? "vừa đủ"
                : row.quantity.toLocaleString("vi-VN", {
                    maximumFractionDigits: 2,
                  }) +
                  " " +
                  row.unit}
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
function Editor() {
  const dispatch = useDispatch(),
    menu = useSelector((s) => s),
    list = useSelector(shopping);
  const [params, setParams] = useSearchParams();
  const incoming = params.get("mon");
  const [cell, choose] = useState(null),
    [pending, wait] = useState(false),
    [notice, report] = useState(""),
    [attempt, retry] = useState(0);
  const busy = menu.status === "saving" || pending;
  const path = "/me/weekly-menu?weekStart=" + menu.week;
  useEffect(() => {
    const controller = new globalThis.AbortController();
    request(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) dispatch(actions.loaded(data));
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          dispatch(
            actions.failure({ status: "loadError", message: e.message }),
          );
      });
    return () => controller.abort();
  }, [path, attempt, dispatch]);
  function weekChange(date) {
    if (!date || date.length !== 10) return;
    const week = monday(date);
    if (week === menu.week) return;
    if (
      menu.dirty &&
      !globalThis.confirm("Bỏ thay đổi chưa lưu và chuyển tuần?")
    )
      return;
    choose(null);
    report("");
    dispatch(actions.open(week));
  }
  async function add(id, day, slot, items) {
    if (pending) return;
    if (items.some((i) => i.recipeId === id) || items.length >= 5) {
      report(
        "Mỗi ô tối đa 5 món khác nhau. Bạn có thể chỉnh số phần của món đã có.",
      );
      return;
    }
    wait(true);
    report("");
    try {
      const r = await request("/recipes/" + encodeURIComponent(id));
      dispatch(
        actions.edit({
          day,
          slot,
          items: [
            ...items,
            {
              recipeId: id,
              servings: r.servings,
              available: true,
              snapshot: {
                title: r.title,
                servings: r.servings,
                ingredients: r.ingredients,
                image: r.image,
              },
            },
          ],
        }),
      );
      choose(null);
      if (incoming) setParams({}, { replace: true });
    } catch (e) {
      report(e.message);
    } finally {
      wait(false);
    }
  }
  async function save() {
    dispatch(actions.saving());
    report("");
    try {
      const csrf = document.cookie
        .split("; ")
        .find((v) => v.startsWith("csrf="))
        ?.slice(5);
      const meals = menu.meals.map((m) => ({
        ...m,
        items: m.items.map(({ recipeId, servings }) => ({
          recipeId,
          servings,
        })),
      }));
      const data = await request(path, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrf || "",
        },
        body: JSON.stringify({ version: menu.version, meals }),
      });
      dispatch(actions.loaded(data));
      report("Đã lưu thực đơn.");
    } catch (e) {
      dispatch(
        actions.failure({
          status: e.status === 409 ? "conflict" : "ready",
          message: e.message,
        }),
      );
    }
  }
  function reload() {
    if (
      menu.dirty &&
      !globalThis.confirm("Tải bản mới và bỏ các sửa đổi đang hiển thị?")
    )
      return;
    choose(null);
    report("");
    dispatch(actions.open(menu.week));
    retry((n) => n + 1);
  }
  const totalPlanned = menu.meals.reduce((sum, m) => sum + m.items.length, 0);
  return (
    <section className="wrap section week-page">
      <div className="week-toolbar">
        <div>
          <h1>Thực đơn tuần</h1>
          <p className="week-subtitle">
            {menu.dirty
              ? "Có thay đổi chưa lưu."
              : "Chọn bữa để thêm món hoặc điều chỉnh khẩu phần."}
          </p>
        </div>
        <div className="week-controls">
          <label className="week-date-field">
            <CalendarDays size={16} aria-hidden="true" />
            <span>Tuần bắt đầu</span>
            <input
              type="date"
              value={menu.week}
              disabled={busy}
              onChange={(e) => weekChange(e.target.value)}
            />
          </label>
          <div className="week-summary" aria-label="Tóm tắt thực đơn">
            <span>{totalPlanned} món đã xếp</span>
            <span>{list.rows.length} nguyên liệu</span>
          </div>
        </div>
      </div>
      {incoming && (
        <p className="week-incoming">
          Chọn ô bữa để thêm món vừa xem.{" "}
          <button onClick={() => setParams({}, { replace: true })}>
            Hủy chọn món
          </button>
        </p>
      )}
      {menu.error && <ErrorBanner>{menu.error}</ErrorBanner>}
      {notice && <StatusAlert tone="success">{notice}</StatusAlert>}
      {menu.status === "loading" ? (
        <LoadingState text="Đang đọc thực đơn tuần…" />
      ) : menu.status === "loadError" ? (
        <ErrorBanner onRetry={reload}>Chưa tải được thực đơn tuần.</ErrorBanner>
      ) : (
        <>
          <fieldset disabled={busy} className="week-grid">
            {days.map((dayName, day) => (
              <section key={day} className="week-day">
                <h2>{dayName}</h2>
                {Object.entries(slots).map(([slot, label]) => {
                  const items =
                    menu.meals.find((m) => m.day === day && m.slot === slot)
                      ?.items ?? [];
                  const SlotIcon = slotIcons[slot] || Sun;
                  function edit(next) {
                    report("");
                    dispatch(actions.edit({ day, slot, items: next }));
                  }
                  return (
                    <div key={slot} className="week-cell">
                      <h3 className="week-meal-head">
                        <SlotIcon size={15} aria-hidden="true" />
                        <span>{label}</span>
                      </h3>
                      {items.map((i, n) => (
                        <div key={i.recipeId} className="week-item-card">
                          <strong className="week-item-title">
                            {i.snapshot.title}
                          </strong>
                          {!i.available && (
                            <p className="week-item-warn">
                              <AlertCircle size={14} aria-hidden="true" />
                              <span>Món đã ẩn/xóa · bỏ qua khi đi chợ</span>
                            </p>
                          )}
                          <div className="week-item-controls">
                            <label>
                              Khẩu phần{" "}
                              <select
                                value={i.servings}
                                onChange={(e) =>
                                  edit(
                                    items.map((x, j) =>
                                      n === j
                                        ? {
                                            ...x,
                                            servings: Number(e.target.value),
                                          }
                                        : x,
                                    ),
                                  )
                                }
                              >
                                {Array.from({ length: 50 }, (_, j) => (
                                  <option key={j} value={j + 1}>
                                    {j + 1}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              className="week-remove-btn"
                              onClick={() =>
                                edit(items.filter((_, j) => j !== n))
                              }
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              <span>Bỏ món</span>
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="week-add-btn"
                        disabled={items.length >= 5}
                        aria-label={"Thêm món " + dayName + " bữa " + label}
                        onClick={() =>
                          incoming
                            ? add(incoming, day, slot, items)
                            : choose(day + slot)
                        }
                      >
                        <Plus size={15} aria-hidden="true" />
                        <span>Thêm món</span>
                      </button>
                      {cell === day + slot && (
                        <PickRecipe
                          add={(id) => add(id, day, slot, items)}
                          close={() => choose(null)}
                        />
                      )}
                    </div>
                  );
                })}
              </section>
            ))}
          </fieldset>
          <div className="week-save-bar">
            <button
              className="btn"
              onClick={save}
              disabled={busy || !menu.dirty || menu.status === "conflict"}
            >
              <Save size={16} aria-hidden="true" />
              <span>
                {menu.status === "saving" ? "Đang lưu…" : "Lưu thực đơn"}
              </span>
            </button>
            {menu.status === "conflict" && (
              <button type="button" onClick={reload}>
                <RefreshCw size={15} aria-hidden="true" />
                <span>Tải bản mới</span>
              </button>
            )}
          </div>
          <Checklist key={menu.week + JSON.stringify(list)} {...list} />
        </>
      )}
    </section>
  );
}
function MemberPlanner() {
  const [store] = useState(createMenuStore);
  return (
    <Provider store={store}>
      <Editor />
    </Provider>
  );
}
export function WeeklyMenuPage() {
  const { session, loading } = useAuth(),
    location = useLocation();
  if (loading) {
    return (
      <section className="wrap section">
        <LoadingState text="Đang đọc tài khoản…" />
      </section>
    );
  }
  if (!session)
    return (
      <section className="wrap section week-page">
        <EmptyState
          icon={CalendarDays}
          title="Thực đơn tuần"
          description="Xếp món cho 7 ngày (Sáng, Trưa, Tối), tự nhân khẩu phần và tổng hợp danh sách nguyên liệu đi chợ gọn trong một màn hình."
          action={
            <Link
              className="btn"
              to="/dang-nhap"
              state={{ returnTo: location.pathname + location.search }}
            >
              Đăng nhập để lập thực đơn
            </Link>
          }
        />
      </section>
    );
  return <MemberPlanner key={session.user.id} />;
}
