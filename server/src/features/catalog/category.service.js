import { Category } from '../../models/Category.js';
import { Recipe } from '../../models/Recipe.js';
import { slugify } from '../../utils/text.js';

export class CategoryError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const notFound = () => new CategoryError(404, 'NOT_FOUND', 'Không tìm thấy loại món.');

function usingCategory(categoryId) {
  return {
    deletedAt: null,
    $or: [{ 'draft.category': categoryId }, { 'published.category': categoryId }],
  };
}

function view(category, recipeCount) {
  return {
    id: category._id,
    name: category.name,
    slug: category.slug,
    icon: category.icon,
    color: category.color,
    recipeCount,
  };
}

async function assertUnique({ name, slug, exceptId }) {
  const filter = { $or: [{ name }, { slug }] };
  if (exceptId) filter._id = { $ne: exceptId };
  if (await Category.exists(filter)) {
    throw new CategoryError(409, 'CONFLICT', 'Đã có loại món trùng tên này.');
  }
}

function makeSlug(name) {
  const slug = slugify(name);
  if (!slug) throw new CategoryError(400, 'INVALID_INPUT', 'Tên loại món cần có chữ hoặc số.');
  return slug;
}

export async function listCategoriesForAdmin() {
  const rows = await Category.find().sort({ name: 1 }).lean();
  const counts = await Promise.all(
    rows.map((row) => Recipe.countDocuments(usingCategory(row._id))),
  );
  const items = rows.map((row, index) => view(row, counts[index]));
  return { items, page: 1, limit: Math.max(items.length, 1), total: items.length };
}

export async function createCategory({ name, icon, color }) {
  const slug = makeSlug(name);
  await assertUnique({ name, slug });
  const category = await Category.create({
    name,
    slug,
    ...(icon && { icon }),
    ...(color && { color }),
  });
  return view(category, 0);
}

export async function updateCategory(categoryId, { name, icon, color }) {
  const category = await Category.findById(categoryId);
  if (!category) throw notFound();
  await assertUnique({ name, slug: makeSlug(name), exceptId: category._id });
  category.name = name;
  if (icon) category.icon = icon;
  if (color) category.color = color;
  await category.save();
  return view(category, await Recipe.countDocuments(usingCategory(category._id)));
}

export async function deleteCategory(categoryId) {
  const category = await Category.findById(categoryId);
  if (!category) throw notFound();
  if (await Recipe.exists(usingCategory(category._id))) {
    throw new CategoryError(
      409,
      'CONFLICT',
      'Còn công thức đang chọn loại món này. Hãy chuyển các món sang loại khác trước khi xóa.',
    );
  }
  await category.deleteOne();
  return { deleted: true, id: String(category._id) };
}
