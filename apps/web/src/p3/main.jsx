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
  Pause,
  Play,
  Eye,
  EyeOff,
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
import {WeeklyMenuPage} from "../features/planner/WeeklyMenu";
import {Discover, Favorites, RecipePreview} from "../features/planner/Discovery";
import {writeFavorite} from "../features/planner/useRecipes";
import { RecipeCards } from "../features/catalog/RecipeCards";
import { MyRecipesPage } from "../features/catalog/MyRecipesPage";
import { RecipeCreatePage, RecipeEditPage } from "../features/catalog/RecipeEditorPage";
import { AdminModerationPage } from "../features/admin/AdminModerationPage";
import { AdminCategoriesPage } from "../features/admin/AdminCategoriesPage";
import { AdminReviewsPage } from "../features/reviews/AdminReviewsPage";
import { ErrorBanner } from "../shared/UiState";
import fixture from "../../../../docs/fixtures/kickoff.json";
import "./style.css";

function Brand() {
  return (
    <Link className="brand" to="/">
      <img src={`${import.meta.env.BASE_URL}logo-so-tay-nia-la.png`} width="48" height="48" alt="" />
      Sổ Tay Nấu Ăn
    </Link>
  );
}
const sections = [
  ["cong-thuc", "Công thức"],
  ["loi-ich", "Lợi ích"],
  ["tinh-nang", "Tính năng"],
  ["faq", "Hỏi đáp"],
];
function Shell() {
  const location = useLocation(),
    [open, setOpen] = useState(false),
    { session, loading, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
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
    setOpen(false);
    const id = new URLSearchParams(location.search).get("muc");
    if (id) document.getElementById(id)?.scrollIntoView();
    else if (!location.search || location.pathname !== "/kham-pha") window.scrollTo(0, 0);
  }, [location]);
  return (
    <>
      <header>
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
            <NavLink end to="/"><House size={20} strokeWidth={2} aria-hidden="true" /> Trang chủ</NavLink>
            <NavLink to="/kham-pha"><Search size={20} strokeWidth={2} aria-hidden="true" /> Khám phá</NavLink>
            <NavLink to="/thuc-don"><CalendarDays size={20} strokeWidth={2} aria-hidden="true" /> Thực đơn tuần</NavLink>
            <NavLink to="/yeu-thich"><Heart size={20} strokeWidth={2} aria-hidden="true" /> Yêu thích</NavLink>
            <NavLink to="/cong-thuc-cua-toi"><NotebookPen size={20} strokeWidth={2} aria-hidden="true" /> Công thức của tôi</NavLink>
          </nav>
          {session ? (
            <div className="account-actions">
              <span className="member">{session.user.name || "Thành viên"}</span>
              {session.user.role === "admin" && (
                <Link className="smallbtn" to="/quan-tri/cong-thuc">Quản trị</Link>
              )}
              <button className="smallbtn" disabled={loggingOut} onClick={endSession}>Đăng xuất</button>
              <ErrorBanner>{logoutError}</ErrorBanner>
            </div>
          ) : !loading && (
            <Link className="btn" to="/dang-nhap">
              Đăng nhập <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <div className="wrap foot-grid">
          <div className="foot-brand">
            <Brand />
            <p>
              Sổ tay dành cho căn bếp Việt — tìm món từ nguyên liệu sẵn có, lưu món hợp vị,
              lên thực đơn cả tuần và gom danh sách đi chợ gọn nhẹ.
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
          <span>Bếp Nhà · Sổ tay công thức nấu ăn cộng đồng</span>
          <span>Dữ liệu và ảnh món minh họa phục vụ trải nghiệm</span>
        </div>
      </footer>
    </>
  );
}

const HERO_DISH_SETS = [
  {
    label: "Bữa cơm gia đình đậm đà",
    main: { name: "Phở bò truyền thống", short: "Phở bò", time: "45 phút", image: "/images/pho-bo.jpg" },
    top: { name: "Bún thịt nướng", short: "Bún thịt nướng", time: "35 phút", image: "/images/bun-thit-nuong.jpg" },
    bottom: { name: "Thịt kho trứng tàu", short: "Thịt kho trứng", time: "50 phút", image: "/images/thit-kho-trung.jpg" },
  },
  {
    label: "Món ngon nấu nhanh mỗi ngày",
    main: { name: "Gà kho gừng", short: "Gà kho gừng", time: "30 phút", image: "/images/ga-kho-gung.jpg" },
    top: { name: "Canh ngao nấu chua", short: "Canh ngao chua", time: "25 phút", image: "/images/canh-ngao-chua.jpg" },
    bottom: { name: "Cơm chiên dương châu", short: "Cơm chiên", time: "20 phút", image: "/images/com-chien-duong-chau.jpg" },
  },
  {
    label: "Thanh đạm & tráng miệng",
    main: { name: "Canh chua cá lóc", short: "Canh chua cá", time: "35 phút", image: "/images/canh-chua-ca.jpg" },
    top: { name: "Nấm đùi gà kho tiêu", short: "Nấm kho tiêu", time: "25 phút", image: "/images/nam-kho-tieu.jpg" },
    bottom: { name: "Bánh flan caramel", short: "Bánh flan", time: "45 phút", image: "/images/banh-flan.jpg" },
  },
];

function HeroDishShowcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setIndex((current) => (current + 1) % HERO_DISH_SETS.length);
      }
    }, 4200);
    return () => window.clearInterval(timer);
  }, [playing]);

  const currentSet = HERO_DISH_SETS[index];

  return (
    <section
      id="loi-ich"
      className={`hero-collage${playing ? " is-playing" : ""}`}
      aria-label="Món ăn gợi ý chuyển động"
    >
      <div className="hero-collage-stage">
        {HERO_DISH_SETS.map((set, i) => {
          const active = i === index;
          return (
            <div
              key={set.label}
              className="hero-collage-group"
              aria-hidden={!active}
            >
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
          <button
            type="button"
            className="hero-collage-toggle"
            aria-label={playing ? "Tạm dừng chuyển món" : "Tiếp tục chuyển món"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <Pause size={18} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Play size={18} strokeWidth={2} aria-hidden="true" />
            )}
          </button>
          {HERO_DISH_SETS.map((set, i) => (
            <button
              key={set.label}
              type="button"
              className="hero-collage-dot"
              aria-label={`Xem bộ món: ${set.label}`}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setPlaying(false);
              }}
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
          <span>Sổ tay nấu ăn gia đình</span>
        </div>
        <h1>
          Hôm nay,
          <br />
          <em>nấu món gì?</em>
        </h1>
        <p>
          Tìm nhanh theo tên món hoặc nguyên liệu sẵn trong tủ lạnh, lưu công thức hợp vị và gom danh sách đi chợ cả tuần.
        </p>
        <form
          className="home-search-bar"
          onSubmit={(event) => {
            event.preventDefault();
            navigate(name.trim() ? "/kham-pha?q=" + encodeURIComponent(name.trim()) : "/kham-pha");
          }}
        >
          <label className="sr-only" htmlFor="home-recipe-name">Tìm món theo tên</label>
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
const features = [
  {
    name: "Khám phá",
    icon: Search,
    to: "/kham-pha",
    cta: "Mở tìm kiếm",
    title: "Bắt đầu từ tủ lạnh",
    desc: "Chọn những nguyên liệu đang có. Những món khớp nhiều nguyên liệu hơn sẽ xuất hiện trước.",
    label: "Nguyên liệu gợi ý",
    rows: ["Trứng gà · 2 quả", "Cà chua · 2 quả", "Hành lá · 1 nhánh"],
  },
  {
    name: "Yêu thích",
    icon: Heart,
    to: "/yeu-thich",
    cta: "Mở món đã lưu",
    title: "Giữ lại món hợp vị",
    desc: "Lưu các công thức bạn muốn nấu lại vào một bộ sưu tập riêng.",
    label: "Bộ sưu tập mẫu",
    rows: ["Đậu hũ sốt cà chua", "Canh bí đỏ thịt bằm", "Bún thịt nướng sả"],
  },
  {
    name: "Thực đơn tuần",
    icon: CalendarDays,
    to: "/thuc-don",
    cta: "Lập thực đơn ngay",
    title: "Xếp món cho cả tuần",
    desc: "Sắp xếp bữa sáng, trưa và tối cho từng ngày để biết trước cần chuẩn bị gì.",
    label: "Thực đơn thứ Hai",
    rows: [
      "Sáng · Phở bò tái chín",
      "Trưa · Gà kho gừng & Canh chua",
      "Tối · Trứng chiên cà chua",
    ],
  },
  {
    name: "Đi chợ",
    icon: ShoppingBasket,
    to: "/thuc-don",
    cta: "Xem danh sách đi chợ",
    title: "Gom gọn từng nguyên liệu",
    desc: "Nguyên liệu trùng tên và đơn vị trong thực đơn được cộng lại để bạn dễ mua đủ lượng.",
    label: "Danh sách đi chợ mẫu",
    rows: ["Trứng gà · 5 quả", "Cà chua · 3 quả", "Hành lá · 1 bó"],
  },
];
function Features() {
  const [idx, select] = useState(0),
    f = features[idx];
  return (
    <section id="tinh-nang" className="wrap section">
      <div className="kicker">Tính năng</div>
      <h2>Mở sổ tay của bạn</h2>
      <div className="tabs" aria-label="Xem trước tính năng">
        {features.map((item, i) => {
          const TabIcon = item.icon;
          return (
            <button
              key={item.name}
              aria-pressed={idx === i}
              onClick={() => select(i)}
            >
              <TabIcon size={20} aria-hidden="true" />
              {item.name}
            </button>
          );
        })}
      </div>
      <div className="panel" aria-live="polite">
        <div>
          <h3>{f.title}</h3>
          <p>{f.desc}</p>
          <Link className="btn panel-cta" to={f.to}>
            {f.cta}
          </Link>
        </div>
        <div className="sample">
          <b>{f.label}</b>
          {f.rows.map((r) => (
            <span key={r}>
              <CheckCircle2 size={15} aria-hidden="true" />
              {r}
            </span>
          ))}
        </div>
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
    fallbackImages: ["/images/canh-chua-ca.jpg", "/images/canh-ngao-chua.jpg", "/images/canh-bi-do-thit-bam.jpg"],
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
    fallbackImages: ["/images/banh-flan.jpg", "/images/che-chuoi-nuoc-cot-dua.jpg", "/images/creme-brulee.jpg"],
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
      {slideImages.length > 0 && (
        <div className="cat-tile-bg" aria-hidden="true">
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
      <div className="cat-tile-scrim" aria-hidden="true" />
      <div className="cat-tile-content">
        <div className="cat-tile-top">
          <span className="cat-tile-badge" aria-hidden="true">
            <CatIcon size={24} strokeWidth={2} />
          </span>
          {count > 0 && <span className="cat-tile-count">{count} món</span>}
        </div>
        <div className="cat-tile-text">
          <strong>{cat.name}</strong>
          <small>{meta.note}</small>
        </div>
      </div>
    </Link>
  );
}

function FridgeBanner() {
  const [selected, setSelected] = useState([]);
  const navigate = useNavigate();

  function toggleItem(item) {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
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
                <button
                  type="button"
                  className="fridge-clear-btn"
                  onClick={() => setSelected([])}
                >
                  Xóa chọn
                </button>
              )}
              <button
                type="button"
                className="btn fridge-submit-btn"
                onClick={handleSearch}
              >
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
      <Features />
      <section className="wrap cta on-tomato">
        <div>
          <h2>Góc bếp của riêng bạn</h2>
          <p>Lưu món hợp vị và lên thực đơn cho những ngày tới.</p>
        </div>
        <Link
          className="btn"
          to={session ? "/cong-thuc/moi" : "/dang-nhap"}
        >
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
      if(intent?.saveId) await writeFavorite(intent.saveId,true);
      const target=intent?.returnTo;
      navigate(
        typeof target === "string" &&
          /^\/(?:thuc-don|kham-pha|yeu-thich|cong-thuc-cua-toi|cong-thuc\/moi|cong-thuc\/[a-f0-9]{24}(?:\/sua)?|quan-tri\/(?:cong-thuc|danh-gia|loai-mon))(?:\?|$)/.test(target)
          ? target
          : "/",
        { replace: true }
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
        {signingUp && <>
          <label htmlFor="account-name">Tên hiển thị</label>
          <input id="account-name" autoComplete="name" maxLength={60} required
            value={name} onChange={e => setName(e.target.value)} />
        </>}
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
