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

const CATEGORIES = [
  { id: "cat-1", name: "Món chính" },
  { id: "cat-2", name: "Canh - Súp" },
];

const RECIPES = [
  {
    id: "r1",
    title: "Phở bò truyền thống",
    summary: "Nước dùng thanh ngọt từ xương ống.",
    image: "/images/pho-bo.jpg",
    category: { id: "cat-1", name: "Món chính" },
    prepMinutes: 15,
    cookMinutes: 30,
    totalMinutes: 45,
    difficulty: "Vừa",
    servings: 2,
    ratingAverage: 4.8,
    ratingCount: 5,
  },
  {
    id: "r2",
    title: "Gà kho gừng",
    summary: "Đậm đà thơm gừng ấm bụng.",
    image: "/images/ga-kho-gung.jpg",
    category: { id: "cat-1", name: "Món chính" },
    prepMinutes: 10,
    cookMinutes: 25,
    totalMinutes: 35,
    difficulty: "Dễ",
    servings: 2,
    ratingAverage: 4.9,
    ratingCount: 4,
  },
  {
    id: "r3",
    title: "Canh ngao nấu chua",
    summary: "Thanh mát giải nhiệt bữa trưa.",
    image: "/images/canh-ngao-chua.jpg",
    category: { id: "cat-2", name: "Canh - Súp" },
    prepMinutes: 10,
    cookMinutes: 15,
    totalMinutes: 25,
    difficulty: "Dễ",
    servings: 2,
    ratingAverage: 4.7,
    ratingCount: 3,
  },
  {
    id: "r4",
    title: "Cơm chiên dương châu",
    summary: "Hạt cơm tơi vàng, đủ sắc màu.",
    image: "/images/com-chien-duong-chau.jpg",
    category: { id: "cat-1", name: "Món chính" },
    prepMinutes: 10,
    cookMinutes: 15,
    totalMinutes: 25,
    difficulty: "Dễ",
    servings: 2,
    ratingAverage: 4.6,
    ratingCount: 2,
  },
];

function mockGuestApi() {
  return vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
    const url = String(input);
    if (url.includes("/api/auth/me")) {
      return jsonResponse({ code: "UNAUTHORIZED", message: "Chưa đăng nhập." }, 401);
    }
    if (url.includes("/api/categories")) {
      return jsonResponse({ items: CATEGORIES });
    }
    if (url.includes("/api/ingredients/suggestions")) {
      return jsonResponse({ items: ["trứng gà", "cà chua", "thịt gà"] });
    }
    if (url.includes("/api/recipes")) {
      const hasIngFilter = url.includes("ingredients=");
      const items = hasIngFilter
        ? RECIPES.map((r) => ({
            ...r,
            matchedIngredients: ["thịt gà"],
            missingIngredients: [],
          }))
        : RECIPES;
      return jsonResponse({ items, page: 1, limit: 12, total: items.length });
    }
    return jsonResponse({}, 404);
  });
}

describe("Trang chủ Hôm nay ăn gì", () => {
  it("hiển thị thương hiệu mới, chuyển ngày & đổi gợi ý ở mục Lập thực đơn cả tuần", async () => {
    mockGuestApi();
    const user = userEvent.setup();
    render(<App />);

    expect(
      (await screen.findAllByRole("link", { name: /Hôm nay ăn gì/i }, { timeout: 4000 })).length,
    ).toBeGreaterThanOrEqual(2);
    expect(await screen.findByText("Khám phá theo danh mục")).toBeInTheDocument();

    const plannerSection = document.getElementById("tinh-nang");
    expect(plannerSection).not.toBeNull();
    expect(within(plannerSection).getByText("Xếp sẵn 7 ngày, nhẹ đầu mỗi bữa")).toBeInTheDocument();

    await user.click(within(plannerSection).getByRole("tab", { name: "T5" }));
    expect(within(plannerSection).getByRole("heading", { name: "Thứ Năm" })).toBeInTheDocument();

    const shuffleBtn = within(plannerSection).getByRole("button", { name: /Đổi gợi ý tuần/i });
    await user.click(shuffleBtn);
    expect(within(plannerSection).getByRole("heading", { name: "Thứ Năm" })).toBeInTheDocument();
  });

  it("chọn nguyên liệu ở Tủ lạnh còn gì? và điều hướng sang trang Khám phá", async () => {
    mockGuestApi();
    const user = userEvent.setup();
    render(<App />);

    const chip = await screen.findByRole("button", { name: /\+ Thịt gà/i }, { timeout: 4000 });
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Tìm theo 1 nguyên liệu/i }));
    expect(
      await screen.findByRole("heading", { name: "Khám phá món ngon" }, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect((await screen.findAllByText(/Khớp 1 nguyên liệu/i)).length).toBe(RECIPES.length);
  });
});

it("ghi nhớ chế độ tối sau khi mở lại trang và cho phép chuyển về sáng", async () => {
  mockGuestApi();
  const user = userEvent.setup();
  const page = render(<App />);
  const toggle = () => screen.getByRole("button", { name: "Chế độ tối" });
  expect(toggle()).toHaveAttribute("aria-pressed", "false");
  await user.click(toggle());
  expect(document.documentElement.dataset.theme).toBe("dark");
  page.unmount();
  render(<App />);
  expect(toggle()).toHaveAttribute("aria-pressed", "true");
  await user.click(toggle());
  expect(document.documentElement.dataset.theme).toBe("light");
});
