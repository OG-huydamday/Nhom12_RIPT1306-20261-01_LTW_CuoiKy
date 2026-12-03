import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { config } from '../src/config.js';
import { connectDb } from '../src/db.js';
import { Category } from '../src/models/Category.js';
import { Recipe } from '../src/models/Recipe.js';
import { User } from '../src/models/User.js';
import { slugify } from '../src/utils/text.js';

const SOME_ID = '507f1f77bcf86cd799439011';

test('route loại món chặn khách chưa đăng nhập', async (t) => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/admin/categories`;
  for (const [route, method] of [
    ['', 'GET'],
    ['', 'POST'],
    [`/${SOME_ID}`, 'PUT'],
    [`/${SOME_ID}`, 'DELETE'],
  ]) {
    const response = await globalThis.fetch(base + route, { method });
    assert.equal(response.status, 401, `${method} ${route}`);
  }
});

test(
  'Loại món admin: thêm, sửa, xóa và chặn xóa khi còn món đang chọn',
  {
    skip: process.env.TEST_DEMO_CATALOG !== '1' && 'Cần MongoDB demo đã seed.',
  },
  async (t) => {
    await connectDb();
    const server = createApp().listen(0, '127.0.0.1');
    await once(server, 'listening');
    const created = { accounts: [], recipes: [], categories: [] };
    t.after(async () => {
      await new Promise((resolve) => server.close(resolve));
      await Recipe.deleteMany({ _id: { $in: created.recipes } });
      await Category.deleteMany({ _id: { $in: created.categories } });
      await User.deleteMany({ _id: { $in: created.accounts } });
      await mongoose.disconnect();
    });
    const base = `http://127.0.0.1:${server.address().port}`;

    async function makeUser(role = 'member') {
      const user = await User.create({
        name: `Test ${role}`,
        email: `${randomUUID()}@example.test`,
        passwordHash: 'test-only',
        role,
      });
      created.accounts.push(user._id);
      const csrf = randomUUID();
      const token = jwt.sign({ sub: user.id, csrf }, config.jwtSecret, { expiresIn: '5m' });
      return { headers: { cookie: `session=${token}`, 'x-csrf-token': csrf } };
    }

    async function call(route, { method = 'GET', as, body } = {}) {
      const headers = { ...as?.headers };
      if (body) headers['content-type'] = 'application/json';
      const response = await globalThis.fetch(base + route, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const type = response.headers.get('content-type') || '';
      return {
        status: response.status,
        data: type.includes('json') ? await response.json() : null,
      };
    }

    const [member, admin, author] = [await makeUser(), await makeUser('admin'), await makeUser()];
    const suffix = randomUUID().slice(0, 8);
    const name = `Loại thử ${suffix}`;

    assert.equal((await call('/api/admin/categories', { as: member })).status, 403);
    assert.equal(
      (await call('/api/admin/categories', { method: 'POST', as: member, body: { name } })).status,
      403,
    );
    assert.equal(
      (
        await call(`/api/admin/categories/${SOME_ID}`, {
          method: 'PUT',
          as: member,
          body: { name },
        })
      ).status,
      403,
    );
    assert.equal(
      (await call(`/api/admin/categories/${SOME_ID}`, { method: 'DELETE', as: member })).status,
      403,
    );

    const post = (body) => call('/api/admin/categories', { method: 'POST', as: admin, body });
    assert.equal((await post({})).status, 400);
    assert.equal((await post({ name: '   ' })).status, 400);
    assert.equal((await post({ name: 'x'.repeat(61) })).status, 400);
    assert.equal(
      (await post({ name: '!!!' })).status,
      400,
      'tên không có chữ hoặc số không tạo được slug',
    );
    assert.equal((await post({ name, color: 'đỏ' })).status, 400);
    assert.equal((await post({ name, icon: 'x'.repeat(17) })).status, 400);

    const added = await post({ name });
    assert.equal(added.status, 201);
    const id = added.data.id;
    created.categories.push(id);
    assert.equal(added.data.name, name);
    assert.equal(added.data.slug, slugify(name));
    assert.equal(added.data.recipeCount, 0);
    assert.ok(added.data.icon);
    assert.ok(added.data.color);

    assert.equal((await post({ name })).status, 409);
    assert.equal((await post({ name: name.toUpperCase() })).status, 409);

    const listed = await call('/api/admin/categories', { as: admin });
    assert.equal(listed.status, 200);
    assert.equal(listed.data.total, listed.data.items.length);
    assert.equal(listed.data.items.find((item) => item.id === id).recipeCount, 0);

    const put = (route, body) =>
      call(`/api/admin/categories/${route}`, { method: 'PUT', as: admin, body });
    const renamed = `${name} sửa`;
    const edited = await put(id, { name: renamed, icon: '🥗', color: '#2f855a' });
    assert.equal(edited.status, 200);
    assert.equal(edited.data.name, renamed);
    assert.equal(edited.data.icon, '🥗');
    assert.equal(edited.data.color, '#2f855a');
    assert.equal(edited.data.slug, added.data.slug);
    assert.equal(
      (await put(id, { name: renamed })).status,
      200,
      'giữ nguyên tên không bị coi là trùng',
    );
    assert.equal((await put('abc', { name })).status, 400);
    assert.equal((await put(SOME_ID, { name })).status, 404);
    assert.equal((await put(id, {})).status, 400);

    const other = await post({ name: `Loại khác ${suffix}` });
    assert.equal(other.status, 201);
    created.categories.push(other.data.id);
    assert.equal(
      (await put(id, { name: other.data.name })).status,
      409,
      'không đổi sang tên của loại khác',
    );

    const draft = await call('/api/recipes', {
      method: 'POST',
      as: author,
      body: { title: `Món loại thử ${suffix}`, category: id },
    });
    assert.equal(draft.status, 201);
    created.recipes.push(draft.data.id);
    const remove = (route) =>
      call(`/api/admin/categories/${route}`, { method: 'DELETE', as: admin });
    const blocked = await remove(id);
    assert.equal(blocked.status, 409);
    assert.equal(blocked.data.code, 'CONFLICT');
    const inUse = await call('/api/admin/categories', { as: admin });
    assert.equal(inUse.data.items.find((item) => item.id === id).recipeCount, 1);

    assert.equal(
      (await call(`/api/recipes/${draft.data.id}`, { method: 'DELETE', as: author })).status,
      200,
    );
    assert.equal((await remove('abc')).status, 400);
    const removed = await remove(id);
    assert.equal(removed.status, 200);
    assert.deepEqual(removed.data, { deleted: true, id });
    assert.equal((await remove(id)).status, 404);
    const after = await call('/api/admin/categories', { as: admin });
    assert.equal(
      after.data.items.some((item) => item.id === id),
      false,
    );
    assert.equal((await remove(other.data.id)).status, 200);
  },
);
