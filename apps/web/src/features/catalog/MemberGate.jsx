import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../p3/auth";

export function MemberGate({ title, children }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <section className="wrap section">
        <p role="status">Đang kiểm tra đăng nhập…</p>
      </section>
    );
  }
  if (!session) {
    return (
      <section className="wrap section">
        <h1 className="mr-title">{title}</h1>
        <p>
          Bạn cần <Link className="mr-link" to="/dang-nhap" state={{ returnTo: location.pathname }}>đăng nhập</Link> để
          viết và quản lý công thức của mình.
        </p>
      </section>
    );
  }
  return children;
}
