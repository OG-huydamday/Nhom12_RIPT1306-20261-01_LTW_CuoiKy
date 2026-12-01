import React from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ClipboardCheck, Lock, ShieldAlert, Star, Tags } from "lucide-react";
import { useAuth } from "../../p3/auth";
import { EmptyState, ErrorBanner, LoadingState } from "../../shared/UiState";
import "./admin.css";

const ADMIN_LINKS = [
  { to: "/quan-tri/cong-thuc", label: "Duyệt công thức", icon: ClipboardCheck },
  { to: "/quan-tri/danh-gia", label: "Đánh giá & Xếp hạng", icon: Star },
  { to: "/quan-tri/loai-mon", label: "Loại món", icon: Tags },
];

export function getCsrfToken() {
  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("csrf="));
  return match ? match.slice("csrf=".length) : "";
}

export async function adminFetch(url, { method = "GET", body, signal } = {}) {
  const headers = {};
  if (method !== "GET" && method !== "HEAD") {
    headers["X-CSRF-Token"] = getCsrfToken();
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const res = await globalThis.fetch(url, {
    method,
    credentials: "same-origin",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const err = new Error(data?.message || "Yêu cầu quản trị chưa thành công.");
    err.status = res.status;
    err.code = data?.code;
    throw err;
  }
  return data;
}

export function AdminShell({ title, className = "", children }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  const isAdmin = session?.user?.role === "admin";

  if (loading) {
    return (
      <section className="wrap section">
        <LoadingState text="Đang kiểm tra quyền truy cập…" />
      </section>
    );
  }

  if (!session) {
    return (
      <section className="wrap section">
        <EmptyState
          icon={Lock}
          title={title}
          description="Bạn cần đăng nhập bằng tài khoản quản trị viên để tiếp tục."
          action={
            <Link className="btn" to="/dang-nhap" state={{ returnTo: location.pathname }}>
              Đăng nhập quản trị
            </Link>
          }
        />
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="wrap section">
        <EmptyState
          icon={ShieldAlert}
          title="Không có quyền truy cập"
          description="Chỉ quản trị viên mới được phép truy cập khu vực quản trị."
          action={
            <>
              <ErrorBanner>Tài khoản hiện tại không có quyền quản trị.</ErrorBanner>
              <Link className="btn" to="/">
                ← Về trang chủ
              </Link>
            </>
          }
        />
      </section>
    );
  }

  return (
    <section className={`wrap section admin-page ${className}`.trim()}>
      <h1>{title}</h1>
      <nav className="admin-subnav" aria-label="Khu vực quản trị">
        {ADMIN_LINKS.map((item) => {
          const NavIcon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <NavIcon size={18} strokeWidth={2} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      {children}
    </section>
  );
}
