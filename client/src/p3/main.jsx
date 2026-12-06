/* global URLSearchParams, window, document */
import React, { useState, useEffect, useRef } from "react";
import {
  House,
  UtensilsCrossed,
  Search,
  Heart,
  CalendarDays,
  NotebookPen,
  Refrigerator,
  Soup,
  Leaf,
  Zap,
  CakeSlice,
  CupSoda,
  CheckCircle2,
  BookmarkCheck,
  CalendarCheck,
  ShoppingBag,
  ShoppingBasket,
  Plus,
  Menu,
  ArrowRight,
  Eye,
  EyeOff,
  Sunrise,
  Sun,
  Moon,
  RefreshCw,
  Clock,
} from "lucide-react";

import {
  HashRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { WeeklyMenuPage } from "../features/planner/WeeklyMenu";
import { Discover, Favorites, RecipePreview } from "../features/planner/Discovery";
import { request, writeFavorite } from "../features/planner/useRecipes";
import { monday, shopping } from "../features/planner/weekStore";
import { RecipeCards } from "../features/catalog/RecipeCards";
import { MyRecipesPage } from "../features/catalog/MyRecipesPage";
import { RecipeCreatePage, RecipeEditPage } from "../features/catalog/RecipeEditorPage";
import { AdminModerationPage } from "../features/admin/AdminModerationPage";
import { AdminCategoriesPage } from "../features/admin/AdminCategoriesPage";
import { AdminReviewsPage } from "../features/reviews/AdminReviewsPage";
import { ErrorBanner } from "../shared/UiState";
import fixture from "../../../docs/fixtures/kickoff.json";
import "./style.css";

function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      return window.localStorage.getItem("bep-nha-theme") === "dark";
    } catch {
      return false;
    }
  });
  React.useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  function toggle() {
    const next = !dark;
    setDark(next);
    try {
      window.localStorage.setItem("bep-nha-theme", next ? "dark" : "light");
    } catch {
      // The current page still supports switching when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Chế độ tối"
      aria-pressed={dark}
      title={dark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      onClick={toggle}
    >
      {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  );
}

function Brand() {
  return (
    <Link className="brand" to="/">
      <img
        src={`${import.meta.env.BASE_URL}logo-hom-nay-an-gi.jpg`}
        width="48"
        height="48"
        alt=""
      />
      Hôm nay ăn gì
    </Link>
  );
}
const sections = [
  ["cong-thuc", "Công thức"],
  ["loi-ich", "Lợi ích"],
  ["tinh-nang", "Thực đơn tuần"],
  ["faq", "Hỏi đáp"],
];
function Shell() {
  const location = useLocation(),
    [open, setOpen] = useState(false),
    { session, loading, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [navCount, setNavCount] = useState(0);
  const firstMountRef = useRef(true);
  async function endSession() {
    setLogoutError("");
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      setLogoutError(error.message);
    } finally {
      setLoggingOut(false);
    }
  }
  useEffect(() => {
    if (firstMountRef.current) {
      firstMountRef.current = false;
      return;
    }
    setNavCount((c) => c + 1);
  }, [location.pathname]);
  useEffect(() => {
    setOpen(false);
    const id = new URLSearchParams(location.search).get("muc");
    if (id) {
      let highlightedEl = null;
      let timerId = 0;
      const frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (!target) return;
        highlightedEl = target;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.classList.remove("is-scroll-target");
        void target.offsetWidth;
        target.classList.add("is-scroll-target");
        timerId = window.setTimeout(() => {
          target.classList.remove("is-scroll-target");
        }, 1400);
      });
      return () => {
        window.cancelAnimationFrame(frame);
        if (timerId) window.clearTimeout(timerId);
        if (highlightedEl) highlightedEl.classList.remove("is-scroll-target");
      };
    }
    if (!location.search || location.pathname !== "/kham-pha") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return undefined;
  }, [location]);
  return (
    <>
      <header>
        {navCount > 0 && <div key={navCount} className="route-progress" aria-hidden="true" />}
        <div className="wrap bar">
          <Brand />
          <button
            className="hamb"
            aria-label="Mở hoặc đóng điều hướng"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Menu size={22} strokeWidth={2} aria-hidden="true" />
          </button>
          <nav className={open ? "open" : ""}>
            <NavLink end to="/">
              <House size={20} strokeWidth={2} aria-hidden="true" /> Trang chủ
            </NavLink>
            <NavLink to="/kham-pha">
              <Search size={20} strokeWidth={2} aria-hidden="true" /> Khám phá
            </NavLink>
            <NavLink to="/thuc-don">
              <CalendarDays size={20} strokeWidth={2} aria-hidden="true" /> Thực đơn tuần
            </NavLink>
            <NavLink to="/yeu-thich">
              <Heart size={20} strokeWidth={2} aria-hidden="true" /> Yêu thích
            </NavLink>
            <NavLink to="/cong-thuc-cua-toi">
              <NotebookPen size={20} strokeWidth={2} aria-hidden="true" /> Công thức của tôi
            </NavLink>
          </nav>
          <ThemeToggle />
          {session ? (
            <div className="account-actions">
              <span className="member">{session.user.name || "Thành viên"}</span>
              {session.user.role === "admin" && (
                <Link className="smallbtn" to="/quan-tri/cong-thuc">
                  Quản trị
                </Link>
              )}
              <button className="smallbtn" disabled={loggingOut} onClick={endSession}>
                Đăng xuất
              </button>
              <ErrorBanner>{logoutError}</ErrorBanner>
            </div>
          ) : (
            !loading && (
              <Link className="btn" to="/dang-nhap">
                Đăng nhập <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
              </Link>
            )
          )}
        </div>
      </header>
      <main>
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
      <footer>
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <Brand />
            <p>
              Sổ tay dành cho căn bếp Việt — tìm món từ nguyên liệu sẵn có, lưu món hợp vị, lên thực
              đơn cả tuần và gom danh sách đi chợ gọn nhẹ.
            </p>
          </div>
          <div className="foot-col">
            <h3>Khám phá</h3>
            <Link to="/kham-pha">Tìm công thức</Link>
            <Link to="/thuc-don">Thực đơn tuần</Link>
            <Link to="/yeu-thich">Món yêu thích</Link>
            <Link to="/cong-thuc-cua-toi">Công thức của tôi</Link>
            <Link to="/cong-thuc/moi">Viết món mới</Link>
          </div>
          <div className="foot-col">
            <h3>Thông tin</h3>
            {sections.map(([id, label]) => (
              <Link key={id} to={"/?muc=" + id}>
                {label}
              </Link>
            ))}
            {!session && <Link to="/dang-nhap">Đăng nhập</Link>}
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>Hôm nay ăn gì · Công thức nấu ăn gia đình</span>
          <span>Dữ liệu và ảnh món minh họa phục vụ trải nghiệm</span>
        </div>
      </footer>
    </>
  );
}

const HERO_DISH_SETS = [
  {
    label: "Bữa cơm gia đình đậm đà",
    main: {
      name: "Phở bò truyền thống",
      short: "Phở bò",
      time: "45 phút",
      image: "/images/pho-bo.jpg",
    },
    top: {
      name: "Bún thịt nướng",
      short: "Bún thịt nướng",
      time: "35 phút",
      image: "/images/bun-thit-nuong.jpg",
    },
    bottom: {
      name: "Thịt kho trứng tàu",
      short: "Thịt kho trứng",
      time: "50 phút",
      image: "/images/thit-kho-trung.jpg",
    },
  },
  {
    label: "Món ngon nấu nhanh mỗi ngày",
    main: {
      name: "Gà kho gừng",
      short: "Gà kho gừng",
      time: "30 phút",
      image: "/images/ga-kho-gung.jpg",
    },
    top: {
      name: "Canh ngao nấu chua",
      short: "Canh ngao chua",
      time: "25 phút",
      image: "/images/canh-ngao-chua.jpg",
    },
    bottom: {
      name: "Cơm chiên dương châu",
      short: "Cơm chiên",
      time: "20 phút",
      image: "/images/com-chien-duong-chau.jpg",
    },
  },
  {
    label: "Thanh đạm & tráng miệng",
    main: {
      name: "Canh chua cá lóc",
      short: "Canh chua cá",
      time: "35 phút",
      image: "/images/canh-chua-ca.jpg",
    },
    top: {
      name: "Nấm đùi gà kho tiêu",
      short: "Nấm kho tiêu",
      time: "25 phút",
      image: "/images/nam-kho-tieu.jpg",
    },
    bottom: {
      name: "Bánh flan caramel",
      short: "Bánh flan",
      time: "45 phút",
      image: "/images/banh-flan.jpg",
    },
  },
];

function HeroDishShowcase() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setIndex((current) => (current + 1) % HERO_DISH_SETS.length);
      }
    }, 4200);
    return () => window.clearInterval(timer);
  }, [index]);

  const currentSet = HERO_DISH_SETS[index];

  return (
    <section id="loi-ich" className="hero-collage is-playing" aria-label="Món ăn gợi ý chuyển động">
      <div className="hero-collage-stage">
        {HERO_DISH_SETS.map((set, i) => {
          const active = i === index;
          return (
            <div key={set.label} className="hero-collage-group" aria-hidden={!active}>
              <Link
                to={`/kham-pha?q=${encodeURIComponent(set.main.name)}`}
                className="hero-plate hero-plate-main"
                tabIndex={active ? 0 : -1}
              >
                <img src={set.main.image} alt={set.main.name} />
                <span className="hero-plate-tag">{set.main.short}</span>
              </Link>
              <Link
                to={`/kham-pha?q=${encodeURIComponent(set.top.name)}`}
                className="hero-plate hero-plate-top"
                tabIndex={active ? 0 : -1}
              >
                <img src={set.top.image} alt={set.top.name} />
                <span className="hero-plate-tag">{set.top.short}</span>
              </Link>
              <Link
                to={`/kham-pha?q=${encodeURIComponent(set.bottom.name)}`}
                className="hero-plate hero-plate-bottom"
                tabIndex={active ? 0 : -1}
              >
                <img src={set.bottom.image} alt={set.bottom.name} />
                <span className="hero-plate-tag">{set.bottom.short}</span>
              </Link>
            </div>
          );
        })}
      </div>

      <div className="hero-collage-bar">
        <span className="hero-collage-caption">{currentSet.label}</span>
        <div className="hero-collage-controls">
          {HERO_DISH_SETS.map((set, i) => (
            <button
              key={set.label}
              type="button"
              className="hero-collage-dot"
              aria-label={`Xem bộ món: ${set.label}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <i />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

const HERO_TAGS = ["Phở bò", "Bún thịt nướng", "Canh chua", "Trứng chiên", "Sinh tố"];
const FRIDGE_BANNER_ITEMS = [
  "Thịt gà",
  "Thịt ba chỉ",
  "Trứng gà",
  "Cà chua",
  "Đậu hũ",
  "Bí đỏ",
  "Rau muống",
  "Nấm đùi gà",
];

function Hero() {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  return (
    <section className="hero on-tomato">
      <div className="hero-copy">
        <div className="hero-eyebrow">
          <UtensilsCrossed size={16} strokeWidth={2} aria-hidden="true" />
          <span>Hôm nay ăn gì · Công thức gia đình</span>
        </div>
        <h1>
          Hôm nay,
          <br />
          <em>nấu món gì?</em>
        </h1>
        <p>
          Tìm nhanh theo tên món hoặc nguyên liệu sẵn trong tủ lạnh, lưu công thức hợp vị và gom
          danh sách đi chợ cả tuần.
        </p>
        <form
          className="home-search-bar"
          onSubmit={(event) => {
            event.preventDefault();
            navigate(name.trim() ? "/kham-pha?q=" + encodeURIComponent(name.trim()) : "/kham-pha");
          }}
        >
          <label className="sr-only" htmlFor="home-recipe-name">
            Tìm món theo tên
          </label>
          <Search size={20} strokeWidth={2} className="home-search-icon" aria-hidden="true" />
          <input
            id="home-recipe-name"
            className="raw-input"
            placeholder="Tìm tên món: phở bò, gà kho gừng, canh chua..."
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button className="btn" type="submit">
            Tìm món <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </form>
        <div className="hero-quick-tags" aria-label="Gợi ý tìm nhanh">
          <span>Gợi ý:</span>
          {HERO_TAGS.map((tag) => (
            <Link key={tag} to={`/kham-pha?q=${encodeURIComponent(tag)}`}>
              {tag}
            </Link>
          ))}
        </div>
      </div>

      <div className="hero-visual">
        <HeroDishShowcase />
      </div>
    </section>
  );
}
const WEEK_DAYS = [
  { short: "T2", full: "Thứ Hai" },
  { short: "T3", full: "Thứ Ba" },
  { short: "T4", full: "Thứ Tư" },
  { short: "T5", full: "Thứ Năm" },
  { short: "T6", full: "Thứ Sáu" },
  { short: "T7", full: "Thứ Bảy" },
  { short: "CN", full: "Chủ nhật" },
];

const WEEK_SLOTS = [
  { key: "breakfast", label: "Sáng", icon: Sunrise },
  { key: "lunch", label: "Trưa", icon: Sun },
  { key: "dinner", label: "Tối", icon: Moon },
];

function bangkokToday() {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function buildSuggestedWeek(recipes, seed) {
  const valid = (recipes || []).filter((item) => item?.id && item?.title);
  if (!valid.length) return [];
  const savory = valid.filter(
    (item) => item.category?.name !== "Tráng miệng" && item.category?.name !== "Đồ uống",
  );
  const pool = savory.length >= 3 ? savory : valid;
  const total = pool.length;
  return WEEK_DAYS.map((day, dIdx) => {
    const usedIds = new Set();
    return {
      day: dIdx,
      slots: WEEK_SLOTS.map((slot, sIdx) => {
        let pickIdx = (seed * 5 + dIdx * 3 + sIdx * 4) % total;
        for (let step = 0; step < total; step++) {
          const candidate = pool[(pickIdx + step) % total];
          if (!usedIds.has(candidate.id) || step === total - 1) {
            usedIds.add(candidate.id);
            return { slot: slot.key, item: candidate };
          }
        }
        return { slot: slot.key, item: pool[pickIdx] };
      }),
    };
  });
}

function Features({ recipes, session }) {
  const [dayIdx, setDayIdx] = useState(() => (new Date().getDay() + 6) % 7);
  const [seed, setSeed] = useState(0);
  const [userMenu, setUserMenu] = useState(null);
  const weekStart = monday(bangkokToday());

  useEffect(() => {
    if (!session) {
      setUserMenu(null);
      return undefined;
    }
    const controller = new globalThis.AbortController();
    request("/me/weekly-menu?weekStart=" + weekStart, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setUserMenu(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [session, weekStart]);

  const userMeals = userMenu?.meals || [];
  const userHasMeals = Boolean(session && userMeals.length > 0);
  const suggestedWeek = buildSuggestedWeek(recipes, seed);
  const currentDay = WEEK_DAYS[dayIdx];

  const daySlotItems = WEEK_SLOTS.map((slot) => {
    if (userHasMeals) {
      const found = userMeals.find((m) => m.day === dayIdx && m.slot === slot.key);
      return { slot, entries: found?.items || [] };
    }
    const found = suggestedWeek[dayIdx]?.slots.find((s) => s.slot === slot.key);
    return { slot, entries: found?.item ? [found.item] : [] };
  });

  const shoppingPreview = userHasMeals ? shopping({ meals: userMeals }) : null;
  const totalUserRecipes = userHasMeals
    ? userMeals.reduce((sum, m) => sum + (m.items?.length || 0), 0)
    : 0;
  const plannedDaysCount = userHasMeals
    ? new Set(userMeals.filter((m) => m.items?.length).map((m) => m.day)).size
    : 7;

  return (
    <section id="tinh-nang" className="wrap section">
      <div className="week-home-head">
        <div>
          <div className="kicker">
            <CalendarDays size={16} strokeWidth={2} aria-hidden="true" /> Lập thực đơn cả tuần
          </div>
          <h2>Xếp sẵn 7 ngày, nhẹ đầu mỗi bữa</h2>
          <p className="week-home-lead">
            Chọn món cho sáng, trưa, tối từ Thứ Hai đến Chủ nhật và gom tự động danh sách đi chợ.
          </p>
        </div>
        <Link className="btn" to="/thuc-don">
          Mở trình lập thực đơn <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      <div className="week-home-board">
        <div className="week-home-schedule">
          <div className="tabs week-home-days" role="tablist" aria-label="Chọn ngày trong tuần">
            {WEEK_DAYS.map((day, i) => {
              const hasReal = userHasMeals && userMeals.some((m) => m.day === i && m.items?.length);
              return (
                <button
                  key={day.short}
                  type="button"
                  role="tab"
                  aria-selected={dayIdx === i}
                  aria-pressed={dayIdx === i}
                  onClick={() => setDayIdx(i)}
                >
                  <span>{day.short}</span>
                  {hasReal && <i className="week-home-day-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="week-home-day-head">
            <h3>{currentDay.full}</h3>
            {!userHasMeals && suggestedWeek.length > 0 && (
              <button
                type="button"
                className="week-home-shuffle"
                onClick={() => setSeed((s) => s + 1)}
              >
                <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                <span>Đổi gợi ý tuần</span>
              </button>
            )}
          </div>

          <div className="week-home-meals" aria-live="polite">
            {daySlotItems.map(({ slot, entries }) => {
              const SlotIcon = slot.icon;
              return (
                <div key={slot.key} className="week-home-meal">
                  <div className="week-home-slot-label">
                    <SlotIcon size={16} strokeWidth={2} aria-hidden="true" />
                    <span>{slot.label}</span>
                  </div>
                  <div className="week-home-slot-body">
                    {entries.length === 0 ? (
                      <Link className="week-home-empty-slot" to="/thuc-don">
                        <Plus size={15} strokeWidth={2} aria-hidden="true" />
                        <span>Chưa có món · thêm vào thực đơn</span>
                      </Link>
                    ) : userHasMeals ? (
                      entries.map((entry) => (
                        <div key={entry.recipeId} className="week-home-dish">
                          <Link className="week-home-dish-main" to={"/cong-thuc/" + entry.recipeId}>
                            {entry.snapshot?.image ? (
                              <img src={entry.snapshot.image} alt="" />
                            ) : (
                              <span className="week-home-dish-fallback" aria-hidden="true">
                                <UtensilsCrossed size={16} />
                              </span>
                            )}
                            <div>
                              <strong>{entry.snapshot?.title}</strong>
                              <small>{entry.servings} khẩu phần</small>
                            </div>
                          </Link>
                        </div>
                      ))
                    ) : (
                      entries.map((recipe) => {
                        const mins = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
                        return (
                          <div key={recipe.id} className="week-home-dish">
                            <Link className="week-home-dish-main" to={"/cong-thuc/" + recipe.id}>
                              {recipe.image ? (
                                <img src={recipe.image} alt="" />
                              ) : (
                                <span className="week-home-dish-fallback" aria-hidden="true">
                                  <UtensilsCrossed size={16} />
                                </span>
                              )}
                              <div>
                                <strong>{recipe.title}</strong>
                                <small>
                                  {recipe.category?.name || "Món ngon"}
                                  {mins > 0 && (
                                    <>
                                      {" · "}
                                      <Clock size={12} aria-hidden="true" /> {mins} phút
                                    </>
                                  )}
                                </small>
                              </div>
                            </Link>
                            <Link
                              className="week-home-add-link"
                              to={"/thuc-don?mon=" + encodeURIComponent(recipe.id)}
                              title="Thêm món này vào thực đơn tuần"
                            >
                              <Plus size={15} strokeWidth={2} aria-hidden="true" />
                              <span>Xếp vào tuần</span>
                            </Link>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="sample week-home-summary">
          <div className="week-home-status">
            <span className={userHasMeals ? "is-live" : "is-sample"}>
              {userHasMeals ? "Thực đơn tuần này của bạn" : "Thực đơn gợi ý 7 ngày"}
            </span>
          </div>

          {userHasMeals ? (
            <>
              <b>
                <ShoppingBasket size={16} aria-hidden="true" /> Đi chợ tuần này ({plannedDaysCount}
                /7 ngày · {totalUserRecipes} món)
              </b>
              {shoppingPreview.rows.length > 0 ? (
                <>
                  {shoppingPreview.rows.slice(0, 5).map((row) => (
                    <span key={row.key}>
                      <CheckCircle2 size={15} aria-hidden="true" />
                      {row.name} ·{" "}
                      {row.unit === null
                        ? "vừa đủ"
                        : `${row.quantity.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} ${row.unit}`}
                    </span>
                  ))}
                  {shoppingPreview.rows.length > 5 && (
                    <p className="week-home-more-note">
                      Và {shoppingPreview.rows.length - 5} nguyên liệu khác trong danh sách đi chợ.
                    </p>
                  )}
                </>
              ) : (
                <p className="week-home-more-note">
                  Mở trình lập thực đơn để xem đủ nguyên liệu cần mua theo khẩu phần.
                </p>
              )}
              <Link className="btn week-home-cta" to="/thuc-don">
                Chỉnh sửa thực đơn tuần
              </Link>
            </>
          ) : (
            <>
              <b>
                <ShoppingBasket size={16} aria-hidden="true" /> Lên lịch tuần gọn trong 1 trang
              </b>
              <span>
                <CheckCircle2 size={15} aria-hidden="true" />
                Xếp 3 bữa Sáng · Trưa · Tối cho đủ 7 ngày
              </span>
              <span>
                <CheckCircle2 size={15} aria-hidden="true" />
                Chỉnh khẩu phần linh hoạt từ 1 đến 50 người
              </span>
              <span>
                <CheckCircle2 size={15} aria-hidden="true" />
                Tự cộng gộp nguyên liệu trùng để đi chợ nhanh
              </span>
              <Link className="btn week-home-cta" to="/thuc-don">
                {session ? "Bắt đầu lập thực đơn" : "Đăng nhập & lập thực đơn"}
              </Link>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
const faqs = [
  [
    "Người mới tập nấu nên bắt đầu từ đâu?",
    "Hãy bắt đầu với món ít nguyên liệu, thời gian nấu ngắn và mức độ dễ. Đọc hết các bước trước khi bật bếp.",
  ],
  [
    "Tôi có thể tìm món bằng nhiều nguyên liệu cùng lúc không?",
    "Có. Màn Khám phá của dự án được thiết kế để ưu tiên món khớp với nhiều nguyên liệu bạn nhập nhất.",
  ],
  [
    "Tôi cần tài khoản để làm gì?",
    "Thành viên có thể lưu món yêu thích, lập thực đơn tuần và tạo danh sách đi chợ từ các bữa đã chọn.",
  ],
];
const CATEGORY_META = {
  "Canh - Súp": {
    icon: Soup,
    note: "Thanh mát tròn bữa",
    tone: "teal",
    fallbackImages: [
      "/images/canh-chua-ca.jpg",
      "/images/canh-ngao-chua.jpg",
      "/images/canh-bi-do-thit-bam.jpg",
    ],
  },
  "Món chay": {
    icon: Leaf,
    note: "Nhẹ nhàng dinh dưỡng",
    tone: "leaf",
    fallbackImages: ["/images/dau-hu-sot-ca-chua.jpg", "/images/nam-kho-tieu.jpg"],
  },
  "Món chính": {
    icon: UtensilsCrossed,
    note: "Đậm vị cơm nhà",
    tone: "tomato",
    fallbackImages: ["/images/pho-bo.jpg", "/images/thit-kho-trung.jpg", "/images/ga-kho-gung.jpg"],
  },
  "Món nhanh": {
    icon: Zap,
    note: "Gọn trong 15 phút",
    tone: "mango",
    fallbackImages: ["/images/rau-muong-xao-toi.jpg", "/images/com-chien-duong-chau.jpg"],
  },
  "Tráng miệng": {
    icon: CakeSlice,
    note: "Ngọt dịu cuối bữa",
    tone: "berry",
    fallbackImages: [
      "/images/banh-flan.jpg",
      "/images/che-chuoi-nuoc-cot-dua.jpg",
      "/images/creme-brulee.jpg",
    ],
  },
  "Đồ uống": {
    icon: CupSoda,
    note: "Giải nhiệt mát lành",
    tone: "teal",
    fallbackImages: ["/images/sinh-to-xoai-cam.jpg", "/images/sua-dau-nanh.jpg"],
  },
};

function CategoryTileCard({ cat, meta, count, images, catIndex }) {
  const CatIcon = meta.icon;
  const slideImages = images.length > 0 ? images : meta.fallbackImages || [];
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    if (slideImages.length < 2) return undefined;
    const intervalMs = 3600 + catIndex * 450;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setPhotoIdx((prev) => (prev + 1) % slideImages.length);
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slideImages.length, catIndex]);

  const activeIdx = slideImages.length > 0 ? photoIdx % slideImages.length : 0;

  return (
    <Link
      className="cat-tile"
      data-tone={meta.tone}
      to={`/kham-pha?category=${encodeURIComponent(cat.id)}`}
    >
      <div className="cat-tile-info">
        <div className="cat-tile-text">
          <strong>{cat.name}</strong>
          <small>{count > 0 ? `${count} món` : meta.note}</small>
        </div>
        <span className="cat-tile-badge" aria-hidden="true">
          <CatIcon size={18} strokeWidth={2} />
        </span>
      </div>
      {slideImages.length > 0 && (
        <div className="cat-tile-dish" aria-hidden="true">
          {slideImages.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              className={idx === activeIdx ? "is-active" : undefined}
            />
          ))}
        </div>
      )}
    </Link>
  );
}

function FridgeBanner() {
  const [selected, setSelected] = useState([]);
  const navigate = useNavigate();

  function toggleItem(item) {
    setSelected((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  }

  function handleSearch() {
    if (!selected.length) {
      navigate("/kham-pha");
      return;
    }
    const query = selected.map((item) => item.toLowerCase()).join(",");
    navigate(`/kham-pha?ingredients=${encodeURIComponent(query)}`);
  }

  return (
    <section className="wrap fridge-banner-wrap" aria-labelledby="fridge-banner-title">
      <div className="fridge-banner on-tomato">
        <div className="fridge-banner-main">
          <div className="fridge-banner-head">
            <div>
              <h2 id="fridge-banner-title">
                <Refrigerator size={26} strokeWidth={2} aria-hidden="true" />
                Tủ lạnh còn gì?
              </h2>
              <p>Chọn nhiều nguyên liệu đang có, món khớp nhiều nhất sẽ đứng đầu.</p>
            </div>
            <div className="fridge-banner-actions">
              {selected.length > 0 && (
                <button type="button" className="fridge-clear-btn" onClick={() => setSelected([])}>
                  Xóa chọn
                </button>
              )}
              <button type="button" className="btn fridge-submit-btn" onClick={handleSearch}>
                {selected.length > 0
                  ? `Tìm theo ${selected.length} nguyên liệu`
                  : "Tìm theo nguyên liệu"}{" "}
                <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="fridge-chips" role="group" aria-label="Chọn nguyên liệu trong tủ lạnh">
            {FRIDGE_BANNER_ITEMS.map((item) => {
              const active = selected.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  className={`fridge-chip${active ? " is-selected" : ""}`}
                  aria-pressed={active}
                  onClick={() => toggleItem(item)}
                >
                  {active ? `✓ ${item}` : `+ ${item}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const { session } = useAuth();
  const [showcase, setShowcase] = useState(fixture.recipeList.items);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const controller = new globalThis.AbortController();
    globalThis
      .fetch("/api/recipes?limit=24", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted && data?.items?.length) {
          setShowcase(data.items);
        }
      })
      .catch(() => {});
    globalThis
      .fetch("/api/categories", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted && data?.items?.length) {
          setCategories(data.items);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const countsByCat = showcase.reduce((acc, item) => {
    const name = item.category?.name;
    if (name) acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const imagesByCat = showcase.reduce((acc, item) => {
    const name = item.category?.name;
    if (name && item.image) {
      if (!acc[name]) acc[name] = [];
      if (!acc[name].includes(item.image)) acc[name].push(item.image);
    }
    return acc;
  }, {});

  return (
    <>
      <Hero />
      {categories.length > 0 && (
        <section className="wrap section cat-showcase" aria-labelledby="cat-heading">
          <div className="recipe-section-head">
            <div>
              <div className="kicker">Chọn theo nhóm món</div>
              <h2 id="cat-heading">Khám phá theo danh mục</h2>
            </div>
            <Link className="recipe-sample-link" to="/cong-thuc/moi">
              <Plus size={16} aria-hidden="true" /> Chia sẻ công thức mới
            </Link>
          </div>
          <div className="cat-grid">
            {categories.map((cat, idx) => {
              const meta = CATEGORY_META[cat.name] || {
                icon: UtensilsCrossed,
                note: "Món ngon chọn lọc",
                tone: "leaf",
                fallbackImages: [],
              };
              return (
                <CategoryTileCard
                  key={cat.id}
                  cat={cat}
                  meta={meta}
                  count={countsByCat[cat.name] || 0}
                  images={imagesByCat[cat.name] || []}
                  catIndex={idx}
                />
              );
            })}
          </div>
        </section>
      )}
      <FridgeBanner />
      <RecipeCards items={showcase} />
      <Features recipes={showcase} session={session} />
      <section className="wrap cta on-tomato">
        <div>
          <h2>Góc bếp của riêng bạn</h2>
          <p>Lưu món hợp vị và lên thực đơn cho những ngày tới.</p>
        </div>
        <Link className="btn" to={session ? "/cong-thuc/moi" : "/dang-nhap"}>
          {session ? "Viết công thức mới" : "Đăng nhập vào sổ tay"}{" "}
          <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
        </Link>
      </section>
      <section className="wrap section faq" id="faq">
        <h2>Câu hỏi thường gặp</h2>
        <div>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
function Login({ signingUp = false }) {
  const intent = useLocation().state;
  const { login, register, loading } = useAuth(),
    navigate = useNavigate(),
    emailRef = useRef(null),
    passRef = useRef(null);
  const [email, setEmail] = useState(""),
    [name, setName] = useState(""),
    [password, setPassword] = useState(""),
    [visible, show] = useState(false),
    [error, report] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy || loading) return;
    report("");
    if (signingUp && !name.trim()) {
      report("Vui lòng nhập tên hiển thị.");
      e.currentTarget.elements.namedItem("account-name").focus();
      return;
    }
    if (!email.trim() || !emailRef.current.validity.valid) {
      report("Vui lòng nhập địa chỉ email hợp lệ.");
      emailRef.current.focus();
      return;
    }
    if (!password) {
      report("Vui lòng nhập mật khẩu.");
      passRef.current.focus();
      return;
    }
    setBusy(true);
    try {
      if (signingUp) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
      if (intent?.saveId) await writeFavorite(intent.saveId, true);
      const target = intent?.returnTo;
      navigate(
        typeof target === "string" &&
          /^\/(?:thuc-don|kham-pha|yeu-thich|cong-thuc-cua-toi|cong-thuc\/moi|cong-thuc\/[a-f0-9]{24}(?:\/sua)?|quan-tri\/(?:cong-thuc|danh-gia|loai-mon))(?:\?|$)/.test(
            target,
          )
          ? target
          : "/",
        { replace: true },
      );
    } catch (err) {
      report(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login wrap">
      <aside>
        <div className="kicker">Sổ tay cá nhân</div>
        <h2>
          Trở về <em>góc bếp quen.</em>
        </h2>
        <p>Những món ngon bạn muốn lưu lại bắt đầu từ đây.</p>
        <ul className="login-points">
          <li>
            <BookmarkCheck size={18} aria-hidden="true" />
            <span>Lưu bộ sưu tập công thức hợp vị gia đình</span>
          </li>
          <li>
            <CalendarCheck size={18} aria-hidden="true" />
            <span>Xếp thực đơn 7 ngày × 3 bữa rõ ràng</span>
          </li>
          <li>
            <ShoppingBag size={18} aria-hidden="true" />
            <span>Tự động gộp nguyên liệu đi chợ nhanh gọn</span>
          </li>
        </ul>
      </aside>
      <form onSubmit={submit} noValidate>
        <h1>{signingUp ? "Đăng ký" : "Đăng nhập"}</h1>
        {signingUp && (
          <>
            <label htmlFor="account-name">Tên hiển thị</label>
            <input
              id="account-name"
              autoComplete="name"
              maxLength={60}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </>
        )}
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          ref={emailRef}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ban@example.com"
        />
        <label htmlFor="pw">Mật khẩu</label>
        <div className="pw">
          <input
            id="pw"
            type={visible ? "text" : "password"}
            autoComplete={signingUp ? "new-password" : "current-password"}
            required
            ref={passRef}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            onClick={() => show(!visible)}
          >
            {visible ? (
              <EyeOff size={18} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Eye size={18} strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
        <ErrorBanner>{error}</ErrorBanner>
        <button disabled={busy || loading} className="btn">
          {busy ? "Đang xử lý…" : signingUp ? "Đăng ký" : "Đăng nhập"}{" "}
          <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <Link className="back" state={intent} to={signingUp ? "/dang-nhap" : "/dang-ky"}>
          {signingUp ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
        </Link>
        <Link className="back" to="/">
          ← Về trang chủ
        </Link>
      </form>
    </div>
  );
}
export function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Home />} />
            <Route path="thuc-don" element={<WeeklyMenuPage />} />
            <Route path="kham-pha" element={<Discover />} />
            <Route path="yeu-thich" element={<Favorites />} />
            <Route path="cong-thuc-cua-toi" element={<MyRecipesPage />} />
            <Route path="cong-thuc/moi" element={<RecipeCreatePage />} />
            <Route path="cong-thuc/:id/sua" element={<RecipeEditPage />} />
            <Route path="cong-thuc/:id" element={<RecipePreview />} />
            <Route path="dang-nhap" element={<Login key="login" />} />
            <Route path="dang-ky" element={<Login key="register" signingUp />} />
            <Route path="quan-tri/cong-thuc" element={<AdminModerationPage />} />
            <Route path="quan-tri/danh-gia" element={<AdminReviewsPage />} />
            <Route path="quan-tri/loai-mon" element={<AdminCategoriesPage />} />
            <Route
              path="*"
              element={
                <section className="wrap section not-found-box">
                  <h1>Không tìm thấy trang này</h1>
                  <p>Đường dẫn bạn mở không tồn tại hoặc đã được chuyển đi.</p>
                  <div className="not-found-actions">
                    <Link className="btn shine" to="/">
                      ← Về trang chủ
                    </Link>
                    <Link className="btn-secondary" to="/kham-pha">
                      Khám phá món ngon
                    </Link>
                  </div>
                </section>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </HashRouter>
  );
}
