/* global URLSearchParams, window */
import React, { useState, useEffect, useRef } from "react";
import {
  UtensilsCrossed,
  Search,
  Heart,
  CalendarDays,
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
import { useCarousel } from "../shared/useCarousel";
import fixture from "../../../../docs/fixtures/kickoff.json";
import "./style.css";

const paths = {
  pot: "M3 10h18M5 11v5a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-5M7 7c2-1-1-2 1-4m4 4c2-1-1-2 1-4m4 4c2-1-1-2 1-4",
  leaf: "M20 3C8 3 3 8 5 15s15 6 15-12ZM4 21 15 10",
  book: "M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5m8-5v5M8 14h2m4 0h2",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  menu: "M3 6h18M3 12h18M3 18h18",
};
function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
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
            <Icon name="menu" />
          </button>
          <nav className={open ? "open" : ""}>
            <NavLink end to="/">Trang chủ</NavLink>
            <NavLink to="/kham-pha">Khám phá</NavLink>
            <NavLink to="/thuc-don">Thực đơn tuần</NavLink>
            <NavLink to="/yeu-thich">Yêu thích</NavLink>
            <NavLink to="/cong-thuc-cua-toi">Công thức của tôi</NavLink>
          </nav>
          {session ? (
            <div className="account-actions">
              <span className="member">{session.user.name || "Thành viên"}</span>
              {session.user.role === "admin" && (
                <Link className="smallbtn" to="/quan-tri/cong-thuc">Quản trị</Link>
              )}
              <button className="smallbtn" disabled={loggingOut} onClick={endSession}>Đăng xuất</button>
              {logoutError && <span role="alert" className="error">{logoutError}</span>}
            </div>
          ) : !loading && (
            <Link className="smallbtn" to="/dang-nhap">
              Đăng nhập <Icon name="arrow" size={15} />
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

const benefits = [
  { title: "Tạo sổ tay nấu ăn riêng của bạn", body: "Gom những công thức hợp khẩu vị vào một chỗ để lần sau mở ra là nấu.", image: "/images/loi-ich-so-tay.jpg" },
  { title: "Tận dụng nguyên liệu sẵn có", body: "Bắt đầu từ vài quả trứng và cà chua trong bếp để tìm món cho bữa tối.", image: "/images/loi-ich-nguyen-lieu.jpg" },
  { title: "Tự tin vào bếp", body: "Xem trước nguyên liệu, rồi theo từng bước khi thử một món mới.", image: "/images/loi-ich-vao-bep.jpg" },
  { title: "Nhẹ đầu chuyện đi chợ", body: "Xếp món cho cả tuần và gom nguyên liệu cần mua vào một danh sách.", image: "/images/loi-ich-di-cho.jpg" },
];

function BenefitCarousel() {
  const { index, setIndex, playing, setPlaying } = useCarousel(benefits.length);
  return (
    <section id="loi-ich" className="cover" aria-label="Lợi ích của sổ tay">
      {benefits.map((benefit, i) => (
        <figure className="dish-slide" key={benefit.title} aria-hidden={i !== index}>
          <img src={benefit.image} alt="" />
          <figcaption>
            <strong>{benefit.title}</strong>
            <span>{benefit.body}</span>
          </figcaption>
        </figure>
      ))}
      <div className="dish-controls">
        <button type="button" aria-label={playing ? "Tạm dừng chuyển ảnh" : "Tiếp tục chuyển ảnh"}
          onClick={() => setPlaying(!playing)}>{playing ? "Ⅱ" : "▶"}</button>
        {benefits.map((benefit, i) => (
          <button key={benefit.title} type="button" aria-label={`Xem: ${benefit.title}`} aria-pressed={i === index}
            onClick={() => { setIndex(i); setPlaying(false); }}><i /></button>
        ))}
      </div>
    </section>
  );
}

const HERO_TAGS = ["Phở bò", "Bún thịt nướng", "Canh chua", "Trứng chiên", "Sinh tố"];
const FRIDGE_ITEMS = ["Thịt gà", "Trứng gà", "Đậu hũ", "Cà chua", "Bí đỏ", "Rau muống"];

function Hero({ dishes = [] }) {
  const [name, setName] = useState("");
  const navigate = useNavigate();
  const picks = dishes.filter((item) => item?.image).slice(0, 2);

  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="hero-eyebrow">
          <UtensilsCrossed size={14} aria-hidden="true" />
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
          <Search size={18} className="home-search-icon" aria-hidden="true" />
          <input
            id="home-recipe-name"
            placeholder="Tìm tên món: phở bò, gà kho gừng, canh chua..."
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button className="btn" type="submit">
            Tìm món <Icon name="arrow" size={16} />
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
        <div className="hero-fridge-row" aria-label="Tìm nhanh theo nguyên liệu tủ lạnh">
          <span>Có sẵn trong tủ lạnh:</span>
          {FRIDGE_ITEMS.map((item) => (
            <Link key={item} to={`/kham-pha?ingredients=${encodeURIComponent(item.toLowerCase())}`}>
              + {item}
            </Link>
          ))}
        </div>
      </div>

      <div className="hero-visual">
        <BenefitCarousel />
        {picks.length > 0 && (
          <div className="hero-dish-strip" aria-label="Món gợi ý nổi bật">
            {picks.map((dish) => {
              const minutes = dish.totalMinutes ?? ((dish.prepMinutes ?? 0) + (dish.cookMinutes ?? 0));
              const isReal = dish.id && !["recipe-demo", "pho-bo", "salad", "bun-thit-nuong", "sinh-to-xoai-cam", "creme-brulee"].includes(dish.id);
              const linkTo = isReal ? `/cong-thuc/${dish.id}` : `/kham-pha?q=${encodeURIComponent(dish.title)}`;
              return (
                <Link key={dish.id} className="hero-mini-card" to={linkTo}>
                  <img src={dish.image} alt={dish.title} />
                  <div className="hero-mini-info">
                    <strong>{dish.title}</strong>
                    <small>{dish.category?.name} · {minutes} phút</small>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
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
              <TabIcon size={16} aria-hidden="true" />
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
  "Món chính": { icon: UtensilsCrossed, note: "Đậm vị cơm nhà" },
  "Canh - Súp": { icon: Soup, note: "Thanh mát tròn bữa" },
  "Món chay": { icon: Leaf, note: "Nhẹ nhàng dinh dưỡng" },
  "Món nhanh": { icon: Zap, note: "Gọn trong 15 phút" },
  "Tráng miệng": { icon: CakeSlice, note: "Ngọt dịu cuối bữa" },
  "Đồ uống": { icon: CupSoda, note: "Giải nhiệt mát lành" },
};

function Home() {
  const { session } = useAuth();
  const [showcase, setShowcase] = useState(fixture.recipeList.items);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const controller = new globalThis.AbortController();
    globalThis
      .fetch("/api/recipes?limit=12", { signal: controller.signal })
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

  return (
    <>
      <Hero dishes={showcase} />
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
            {categories.map((cat) => {
              const meta = CATEGORY_META[cat.name] || { icon: UtensilsCrossed, note: "Món ngon chọn lọc" };
              const CatIcon = meta.icon;
              const count = countsByCat[cat.name] || 0;
              return (
                <Link
                  key={cat.id}
                  className="cat-tile"
                  to={`/kham-pha?category=${encodeURIComponent(cat.id)}`}
                >
                  <CatIcon size={20} aria-hidden="true" />
                  <div className="cat-tile-text">
                    <strong>{cat.name}</strong>
                    <small>{count > 0 ? `${count} món · ${meta.note}` : meta.note}</small>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      <RecipeCards items={showcase} />
      <Features />
      <section className="wrap cta">
        <div>
          <h2>Góc bếp của riêng bạn</h2>
          <p>Lưu món hợp vị và lên thực đơn cho những ngày tới.</p>
        </div>
        <Link
          className="btn light"
          to={session ? "/cong-thuc/moi" : "/dang-nhap"}
        >
          {session ? "Viết công thức mới" : "Đăng nhập vào sổ tay"}{" "}
          <Icon name="arrow" />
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
            {visible ? "Ẩn" : "Hiện"}
          </button>
        </div>
        <p role="alert" className="error">
          {error}
        </p>
        <button disabled={busy || loading} className="btn">
          {busy ? "Đang xử lý…" : signingUp ? "Đăng ký" : "Đăng nhập"} <Icon name="arrow" />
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
                    <Link className="btn light" to="/kham-pha">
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
