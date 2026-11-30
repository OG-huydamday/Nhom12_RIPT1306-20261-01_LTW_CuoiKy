import { useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Users, Star, ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCarousel } from "../../shared/useCarousel";

const FIXTURE_IDS = new Set([
  "recipe-demo",
  "pho-bo",
  "salad",
  "bun-thit-nuong",
  "sinh-to-xoai-cam",
  "creme-brulee",
]);

export function RecipeCards({ items }) {
  const groups = new Map();
  for (const recipe of items) {
    const name = recipe.category?.name || "Khác";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(recipe);
  }
  const [selected, setSelected] = useState(null);
  const category = groups.has(selected) ? selected : groups.keys().next().value;
  const recipes = groups.get(category) || [];
  const { index, setIndex, playing, setPlaying } = useCarousel(recipes.length, category);
  const current = index % (recipes.length || 1);
  function step(direction) {
    setPlaying(false);
    setIndex((current + direction + recipes.length) % recipes.length);
  }
  return (
    <section className="wrap section" id="cong-thuc" aria-labelledby="recipe-heading">
      <div className="recipe-section-head">
        <div>
          <div className="kicker">Bếp đang nổi bật</div>
          <h2 id="recipe-heading">Công thức gợi ý hôm nay</h2>
        </div>
        <Link className="recipe-sample-link" to="/kham-pha">
          Xem tất cả công thức <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="tabs recipe-categories" role="group" aria-label="Chọn loại món">
        {Array.from(groups.keys(), name => (
          <button key={name} type="button" aria-pressed={name === category}
            onClick={() => { setSelected(name); setIndex(0); }}>{name}</button>
        ))}
      </div>
      <div className="recipe-stage">
        {items.map(recipe => {
          const totalMinutes = recipe.totalMinutes ?? ((recipe.prepMinutes ?? 0) + (recipe.cookMinutes ?? 0));
          const isReal = recipe.id && !FIXTURE_IDS.has(recipe.id);
          return (
            <article key={recipe.id} className="recipe-card" aria-hidden={recipe.id !== recipes[current]?.id}>
              {recipe.image && <img src={recipe.image} alt={recipe.title} />}
              <div className="recipe-body">
                <span className="recipe-cat-pill">{recipe.category?.name}</span>
                <h3>{recipe.title}</h3>
                <p>{recipe.summary}</p>
                <p className="recipe-meta">
                  <span><Clock size={15} aria-hidden="true" /> {totalMinutes} phút</span>
                  <span>· {recipe.difficulty}</span>
                  <span><Users size={15} aria-hidden="true" /> {recipe.servings} phần</span>
                  {recipe.ratingCount > 0 && (
                    <span className="recipe-star"><Star size={14} fill="currentColor" aria-hidden="true" /> {recipe.ratingAverage} ({recipe.ratingCount})</span>
                  )}
                </p>
                <Link
                  className="btn recipe-detail-cta"
                  to={isReal ? `/cong-thuc/${recipe.id}` : `/kham-pha?q=${encodeURIComponent(recipe.title)}`}
                >
                  {isReal ? "Xem công thức chi tiết" : "Tìm công thức này"}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {recipes.length > 1 && <div className="recipe-controls" role="group" aria-label="Chuyển món trong nhóm">
        <button type="button" aria-label="Món trước" onClick={() => step(-1)}><ChevronLeft size={18} /></button>
        <span>{current + 1} / {recipes.length}</span>
        <button type="button" aria-label="Món tiếp theo" onClick={() => step(1)}><ChevronRight size={18} /></button>
        <button type="button" onClick={() => setPlaying(!playing)}>
          {playing ? <><Pause size={14} aria-hidden="true" /> Tạm dừng</> : <><Play size={14} aria-hidden="true" /> Tự chuyển</>}
        </button>
      </div>}
      {!items.length && <p>Chưa có công thức để hiển thị.</p>}
    </section>
  );
}
