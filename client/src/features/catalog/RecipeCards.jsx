import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  ArrowRight,
  Heart,
  Sparkles,
  Sun,
  CloudRain,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useFavorites } from "../planner/Discovery";
import { EmptyState, ErrorBanner } from "../../shared/UiState";

const FIXTURE_IDS = new Set([
  "recipe-demo",
  "pho-bo",
  "salad",
  "bun-thit-nuong",
  "sinh-to-xoai-cam",
  "creme-brulee",
]);

const SEASONS = [
  { key: "all", label: "Tất cả mùa", icon: Calendar, pattern: null },
  {
    key: "mùa nóng",
    label: "Mùa nóng",
    icon: Sun,
    pattern:
      /canh chua|canh ngao|salad|sinh tố|xoài|cam|rau muống|bún thịt nướng|chè chuối|sữa đậu nành|bánh flan|mùa nóng|giải nhiệt/i,
  },
  {
    key: "mùa mưa",
    label: "Mùa mưa",
    icon: CloudRain,
    pattern: /phở|gà kho|thịt kho|nấm đùi gà|bí đỏ|đậu hũ|sốt cà|gừng|mùa mưa|nóng hổi/i,
  },
  {
    key: "quanh năm",
    label: "Quanh năm",
    icon: Sparkles,
    pattern:
      /trứng chiên|cơm chiên|bún thịt nướng|thịt kho|đậu hũ|kem trứng|bánh flan|sữa đậu nành|phở bò|quanh năm|cơm nhà/i,
  },
];

export function RecipeCards({ items }) {
  const fav = useFavorites();
  const groups = new Map();
  for (const recipe of items) {
    const name = recipe.category?.name || "Khác";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(recipe);
  }

  const [selected, setSelected] = useState("all");
  const [season, setSeason] = useState("all");
  const [sortBy, setSortBy] = useState("rating");
  const [limit, setLimit] = useState(9);

  const activeTab = selected === "all" || groups.has(selected) ? selected : "all";
  const byCategory = activeTab === "all" ? items : groups.get(activeTab) || [];
  const activeSeason = SEASONS.find((item) => item.key === season) || SEASONS[0];
  const bySeason = !activeSeason.pattern
    ? byCategory
    : byCategory.filter((r) => activeSeason.pattern.test(`${r.title || ""} ${r.summary || ""}`));
  const sorted =
    sortBy === "rating"
      ? [...bySeason].sort(
          (a, b) =>
            (b.ratingAverage || 0) - (a.ratingAverage || 0) ||
            (b.ratingCount || 0) - (a.ratingCount || 0),
        )
      : bySeason;
  const visibleRecipes = sorted.slice(0, limit);
  const remaining = Math.max(0, sorted.length - visibleRecipes.length);

  return (
    <section className="home-recipes-band" id="cong-thuc" aria-labelledby="recipe-heading">
      <div className="wrap">
        <div className="recipe-section-head">
          <div>
            <div className="kicker">Đề xuất nổi bật</div>
            <h2 id="recipe-heading">Công thức gợi ý hôm nay</h2>
          </div>
          <Link className="recipe-sample-link" to="/kham-pha">
            Xem tất cả công thức <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="tabs recipe-categories" role="group" aria-label="Chọn loại món">
          <button
            type="button"
            aria-pressed={activeTab === "all"}
            onClick={() => {
              setSelected("all");
              setLimit(9);
            }}
          >
            Tất cả ({items.length})
          </button>
          {Array.from(groups.keys(), (name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === activeTab}
              onClick={() => {
                setSelected(name);
                setLimit(9);
              }}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="home-filter-bar">
          <div className="home-season-group" role="group" aria-label="Lọc món theo mùa">
            <span className="home-filter-label">Theo mùa:</span>
            {SEASONS.map((item) => {
              const SeasonIcon = item.icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  className="home-season-pill"
                  aria-pressed={season === item.key}
                  onClick={() => {
                    setSeason(item.key);
                    setLimit(9);
                  }}
                >
                  <SeasonIcon size={14} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <label className="home-sort-field">
            <span>Sắp xếp:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="rating">Sao cao &amp; nhiều đánh giá</option>
              <option value="recent">Mới cập nhật</option>
            </select>
          </label>
        </div>

        {fav.error && <ErrorBanner>{fav.error}</ErrorBanner>}

        {visibleRecipes.length > 0 ? (
          <>
            <div className="home-recipe-grid">
              {visibleRecipes.map((recipe) => {
                const totalMinutes =
                  recipe.totalMinutes ?? (recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0);
                const isReal = recipe.id && !FIXTURE_IDS.has(recipe.id);
                const target = isReal
                  ? `/cong-thuc/${recipe.id}`
                  : `/kham-pha?q=${encodeURIComponent(recipe.title)}`;
                const saved = isReal && fav.ids.has(recipe.id);
                const busy = fav.busy === recipe.id;

                return (
                  <article key={recipe.id} className="home-recipe-card">
                    <div className="home-recipe-media">
                      <Link className="home-recipe-thumb" to={target}>
                        {recipe.image ? (
                          <img src={recipe.image} alt={recipe.title} loading="lazy" />
                        ) : (
                          <div className="home-recipe-empty" aria-hidden="true">
                            Hôm nay ăn gì
                          </div>
                        )}
                        {recipe.ratingCount > 0 && (
                          <span className="home-recipe-star-badge">
                            <Star
                              size={14}
                              strokeWidth={2}
                              fill="currentColor"
                              aria-hidden="true"
                            />{" "}
                            {recipe.ratingAverage}
                          </span>
                        )}
                      </Link>
                      {isReal && (
                        <button
                          type="button"
                          className="home-fav-circle"
                          aria-pressed={saved}
                          aria-label={
                            saved
                              ? `Bỏ lưu ${recipe.title} khỏi yêu thích`
                              : `Lưu ${recipe.title} vào yêu thích`
                          }
                          disabled={
                            fav.restoring ||
                            fav.busy !== null ||
                            fav.list.loading ||
                            !!(fav.list.error && fav.list.error.status !== 401)
                          }
                          onClick={() => fav.toggle(recipe.id)}
                        >
                          <Heart
                            size={20}
                            strokeWidth={2}
                            fill={saved ? "currentColor" : "none"}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                    <div className="home-recipe-body">
                      <h3>
                        <Link to={target}>{recipe.title}</Link>
                      </h3>
                      <p className="home-recipe-sub">
                        <span className="meta">
                          <Clock size={16} strokeWidth={2} aria-hidden="true" /> {totalMinutes} phút
                        </span>
                        <span>· {recipe.difficulty}</span>
                        {recipe.ratingCount > 0 && <span>· {recipe.ratingCount} đánh giá</span>}
                        {busy && <span>· Đang lưu…</span>}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
            {sorted.length > 9 && (
              <div className="home-recipe-more">
                {remaining > 0 ? (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setLimit((n) => n + 9)}
                  >
                    <span>Xem thêm {remaining} món khác</span>
                    <ChevronDown size={20} strokeWidth={2} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" className="btn-secondary" onClick={() => setLimit(9)}>
                    <span>Thu gọn danh sách</span>
                    <ChevronUp size={20} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <EmptyState description="Chưa có món nào phù hợp bộ lọc mùa đang chọn." />
        )}
      </div>
    </section>
  );
}
