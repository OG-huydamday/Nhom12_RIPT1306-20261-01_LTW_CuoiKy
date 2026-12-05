import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/p3/main";

function jsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}

const RECIPE_ID = "507f1f77bcf86cd799439011";
const CATEGORY = { id: "cat-1", name: "Món chính" };

const PUBLISHED_CONTENT = {
  title: "Thịt kho tàu",
  summary: "Món kho mềm béo đậm vị.",
  image: null,
  category: CATEGORY.id,
  prepMinutes: 15,
  cookMinutes: 45,
  difficulty: "Vừa",
  servings: 4,
  ingredients: [{ name: "Thịt ba chỉ", quantityType: "exact", quantity: 500, unit: "g", note: "" }],
  steps: [{ order: 1, text: "Ướp thịt rồi kho liu riu.", timerMinutes: 45, image: null }],
  tags: ["cơm nhà"],
};

describe("Cập nhật công thức sau khi đã duyệt & Quản trị phê duyệt", () => {
  it("cho phép tác giả gửi cập nhật từ công thức đã duyệt chờ quản trị viên duyệt", async () => {
    const calls = [];
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init = {}) => {
      const url = String(input);
      const method = (init.method || "GET").toUpperCase();
      calls.push({ url, method, body: init.body });

      if (url.includes("/api/auth/me")) {
        return jsonResponse({
          user: { id: "u-author", name: "Tác giả", email: "tacgia@example.test", role: "member" },
        });
      }
      if (url.includes("/api/categories")) {
        return jsonResponse({ items: [CATEGORY] });
      }
      if (url.includes(`/api/me/recipes/${RECIPE_ID}`)) {
        return jsonResponse({
          id: RECIPE_ID,
          moderationStatus: "approved",
          visibility: "visible",
          publishedVersion: 1,
          draftVersion: 1,
          published: PUBLISHED_CONTENT,
          draft: null,
        });
      }
      if (url.includes("/api/me/recipes?")) {
        return jsonResponse({ items: [], page: 1, limit: 6, total: 0 });
      }
      if (url.includes(`/api/recipes/${RECIPE_ID}/submit`) && method === "POST") {
        return jsonResponse({
          id: RECIPE_ID,
          moderationStatus: "pending",
          publishedVersion: 1,
          draftVersion: 2,
          published: PUBLISHED_CONTENT,
          draft: { ...PUBLISHED_CONTENT, title: "Thịt kho trứng cút" },
        });
      }
      if (url.includes(`/api/recipes/${RECIPE_ID}`) && method === "PUT") {
        return jsonResponse({
          id: RECIPE_ID,
          moderationStatus: "draft",
          publishedVersion: 1,
          draftVersion: 2,
          published: PUBLISHED_CONTENT,
          draft: { ...PUBLISHED_CONTENT, title: "Thịt kho trứng cút" },
        });
      }
      return jsonResponse({}, 404);
    });

    window.location.hash = `#/cong-thuc/${RECIPE_ID}/sua`;
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Cập nhật công thức đã duyệt" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/điểm sao và đánh giá cũ của món sẽ đặt lại về 0/i),
    ).toBeInTheDocument();

    const titleInput = screen.getByLabelText(/Tên món/i);
    await user.clear(titleInput);
    await user.type(titleInput, "Thịt kho trứng cút");

    await user.click(screen.getByRole("button", { name: /Gửi cập nhật chờ duyệt/i }));

    await waitFor(() => {
      expect(calls.some((c) => c.method === "PUT" && c.url.includes(RECIPE_ID))).toBe(true);
      expect(calls.some((c) => c.method === "POST" && c.url.endsWith("/submit"))).toBe(true);
    });
    expect(
      await screen.findByText(/Đã gửi cập nhật “Thịt kho trứng cút” chờ quản trị viên duyệt/i),
    ).toBeInTheDocument();
  });

  it("quản trị viên thấy mục thay đổi và duyệt cập nhật đặt lại đánh giá", async () => {
    const reviewRequests = [];
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init = {}) => {
      const url = String(input);
      const method = (init.method || "GET").toUpperCase();

      if (url.includes("/api/auth/me")) {
        return jsonResponse({
          user: {
            id: "u-admin",
            name: "Quản trị viên",
            email: "admin@example.test",
            role: "admin",
          },
        });
      }
      if (url.includes("/api/admin/recipes?")) {
        return jsonResponse({
          items: [
            {
              id: RECIPE_ID,
              title: "Thịt kho trứng cút",
              summary: PUBLISHED_CONTENT.summary,
              author: { id: "u-author", name: "Tác giả", email: "tacgia@example.test" },
              moderationStatus: "pending",
              visibility: "visible",
              draftVersion: 2,
              publishedVersion: 1,
              hasPublished: true,
              rejectReason: null,
            },
          ],
          page: 1,
          limit: 24,
          total: 1,
        });
      }
      if (url.includes(`/api/admin/recipes/${RECIPE_ID}/review`) && method === "POST") {
        reviewRequests.push(JSON.parse(init.body));
        return jsonResponse({
          id: RECIPE_ID,
          moderationStatus: "approved",
          visibility: "visible",
          draftVersion: 2,
          publishedVersion: 2,
          ratingAverage: 0,
          ratingCount: 0,
          isUpdate: true,
          ratingsReset: true,
        });
      }
      if (url.includes(`/api/admin/recipes/${RECIPE_ID}`)) {
        return jsonResponse({
          id: RECIPE_ID,
          author: { id: "u-author", name: "Tác giả", email: "tacgia@example.test" },
          moderationStatus: "pending",
          visibility: "visible",
          draftVersion: 2,
          publishedVersion: 1,
          published: { ...PUBLISHED_CONTENT, category: CATEGORY },
          draft: {
            ...PUBLISHED_CONTENT,
            title: "Thịt kho trứng cút",
            category: CATEGORY,
          },
        });
      }
      return jsonResponse({}, 404);
    });

    window.location.hash = "#/quan-tri/cong-thuc";
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText(/Yêu cầu cập nhật/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Xem & duyệt/i }));

    const detail = await screen.findByLabelText("Chi tiết kiểm duyệt công thức");
    expect(within(detail).getByText("Tên món")).toBeInTheDocument();
    await user.click(within(detail).getByRole("button", { name: /Duyệt bản cập nhật/i }));

    await waitFor(() => {
      expect(reviewRequests).toEqual([{ action: "approve", version: 2 }]);
    });
    expect(
      await screen.findByText(/Đã duyệt cập nhật công thức và đặt lại sao, đánh giá về ban đầu/i),
    ).toBeInTheDocument();
  });

  it("món mới chưa công khai và chờ duyệt hiển thị Chưa công khai và ẩn nút Ẩn khỏi công khai", async () => {
    const NEW_ID = "507f1f77bcf86cd799439022";
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return jsonResponse({
          user: {
            id: "u-admin",
            name: "Quản trị viên",
            email: "admin@example.test",
            role: "admin",
          },
        });
      }
      if (url.includes("/api/admin/recipes?")) {
        return jsonResponse({
          items: [
            {
              id: NEW_ID,
              title: "Nấm xào sả ớt",
              summary: "Món chay mới.",
              author: { id: "u-author", name: "Tác giả", email: "tacgia@example.test" },
              moderationStatus: "pending",
              visibility: "visible",
              draftVersion: 1,
              publishedVersion: 0,
              hasPublished: false,
              rejectReason: null,
            },
          ],
          page: 1,
          limit: 24,
          total: 1,
        });
      }
      if (url.includes(`/api/admin/recipes/${NEW_ID}`)) {
        return jsonResponse({
          id: NEW_ID,
          author: { id: "u-author", name: "Tác giả", email: "tacgia@example.test" },
          moderationStatus: "pending",
          visibility: "visible",
          draftVersion: 1,
          publishedVersion: 0,
          published: null,
          draft: { ...PUBLISHED_CONTENT, title: "Nấm xào sả ớt", category: CATEGORY },
        });
      }
      return jsonResponse({}, 404);
    });

    window.location.hash = "#/quan-tri/cong-thuc";
    const user = userEvent.setup();
    render(<App />);

    const table = await screen.findByRole("table");
    expect(within(table).getByText("Chưa công khai")).toBeInTheDocument();
    expect(within(table).queryByText("Đang hiện")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Xem & duyệt/i }));
    const detail = await screen.findByLabelText("Chi tiết kiểm duyệt công thức");
    expect(within(detail).getByText("Chưa công khai")).toBeInTheDocument();
    expect(
      within(detail).queryByRole("button", { name: /Ẩn khỏi công khai/i }),
    ).not.toBeInTheDocument();
  });
});
