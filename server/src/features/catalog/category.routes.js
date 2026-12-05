import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../../middleware/auth.js';
import { isObjectId } from '../reviews/schema.js';
import {
  CategoryError,
  createCategory,
  deleteCategory,
  listCategoriesForAdmin,
  updateCategory,
} from './category.service.js';

const categoryInput = z.object({
  name: z.string().trim().min(1).max(60),
  icon: z.string().trim().min(1).max(16).optional(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional(),
});

const invalid = (res, message) => res.status(400).json({ code: 'INVALID_INPUT', message });
const INVALID_BODY =
  'Cần nhập tên loại món (tối đa 60 ký tự); biểu tượng tối đa 16 ký tự; màu dạng #rrggbb.';

function handle(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res);
    } catch (error) {
      if (error instanceof CategoryError) {
        return res.status(error.status).json({ code: error.code, message: error.message });
      }
      return next(error);
    }
  };
}

export const adminCategoriesRouter = Router();

adminCategoriesRouter.use(requireAuth, requireAdmin, (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

adminCategoriesRouter.get(
  '/',
  handle(async (_req, res) => {
    res.json(await listCategoriesForAdmin());
  }),
);

adminCategoriesRouter.post(
  '/',
  handle(async (req, res) => {
    const parsed = categoryInput.safeParse(req.body);
    if (!req.is('application/json') || !parsed.success) return invalid(res, INVALID_BODY);
    res.status(201).json(await createCategory(parsed.data));
  }),
);

adminCategoriesRouter.put(
  '/:id',
  handle(async (req, res) => {
    if (!isObjectId(req.params.id)) return invalid(res, 'Mã loại món không hợp lệ.');
    const parsed = categoryInput.safeParse(req.body);
    if (!req.is('application/json') || !parsed.success) return invalid(res, INVALID_BODY);
    res.json(await updateCategory(req.params.id, parsed.data));
  }),
);

adminCategoriesRouter.delete(
  '/:id',
  handle(async (req, res) => {
    if (!isObjectId(req.params.id)) return invalid(res, 'Mã loại món không hợp lệ.');
    res.json(await deleteCategory(req.params.id));
  }),
);
