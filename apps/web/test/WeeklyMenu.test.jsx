import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/p3/main";

function jsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  });
}

const RECIPE_A = {
  id: "507f1f77bcf86cd799439021",
  title: "Phở bò tái chín",
  servings: 2,
  ingredients: [
    { name: "Thịt bò", quantityType: "exact", quantity: 200, unit: "g" },
    { name: "Hành lá", quantityType: "to-taste" },
  ],
};

const RECIPE_B = {
  id: "507f1f77bcf86cd799439022",
  title: "Bún chả Hà Nội",
  servings: 2,
  ingredients: [{ name: "Thịt ba chỉ", quantityType: "exact", quantity: 300, unit: "g" }],
};

describe("Thực đơn tuần & Danh sách đi chợ", () => {
  it("chuyển trang bộ chọn món với < / > và tự động gom danh sách đi chợ khi thêm món", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.includes("/api/auth/me")) {
        return jsonResponse({
          user: {
            id: "u-member",
            name: "Thành viên",
            email: "member@example.test",
            role: "member",
          },
        });
      }
      if (url.includes("/api/me/weekly-menu")) {
        const weekStart =
          new globalThis.URL(url, "http://localhost").searchParams.get("weekStart") || "2026-11-30";
        return jsonResponse({ weekStart, version: 1, meals: [] });
      }
      if (url.includes(`/api/recipes/${RECIPE_B.id}`)) {
        return jsonResponse(RECIPE_B);
      }
      if (url.includes("/api/recipes?limit=6&page=2")) {
        return jsonResponse({ items: [RECIPE_B], page: 2, limit: 6, total: 7 });
      }
      if (url.includes("/api/recipes?limit=6&page=1")) {
        return jsonResponse({
          items: [
            RECIPE_A,
            { id: "r2", title: "Món 2" },
            { id: "r3", title: "Món 3" },
            { id: "r4", title: "Món 4" },
            { id: "r5", title: "Món 5" },
            { id: "r6", title: "Món 6" },
          ],
          page: 1,
          limit: 6,
          total: 7,
        });
      }
      return jsonResponse({}, 404);
    });

    window.location.hash = "#/thuc-don";
    const user = userEvent.setup();
    render(<App />);

    const addBtn = await screen.findByRole(
      "button",
      { name: "Thêm món Thứ Hai bữa Sáng" },
      { timeout: 5000 },
    );
    await user.click(addBtn);

    expect(await screen.findByText("1 / 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Trang sau" }));
    expect(await screen.findByText("2 / 2")).toBeInTheDocument();

    const dishPick = await screen.findByRole("button", { name: RECIPE_B.title });
    await user.click(dishPick);

    const shoppingHeading = await screen.findByRole("heading", { name: "Danh sách đi chợ" });
    const shoppingSection = shoppingHeading.closest("section");
    expect(within(shoppingSection).getByText(/thịt ba chỉ/i)).toBeInTheDocument();
    expect(within(shoppingSection).getByText(/300 g/i)).toBeInTheDocument();

    const checkbox = within(shoppingSection).getByRole("checkbox");
    await user.click(checkbox);
    expect(within(shoppingSection).getByText("Đã chọn 1/1 nguyên liệu")).toBeInTheDocument();
  });
});
