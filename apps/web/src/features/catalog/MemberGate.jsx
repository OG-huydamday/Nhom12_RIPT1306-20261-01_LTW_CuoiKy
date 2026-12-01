import { Link, useLocation } from "react-router-dom";
import { Lock } from "lucide-react";
import { useAuth } from "../../p3/auth";
import { EmptyState, LoadingState } from "../../shared/UiState";

export function MemberGate({ title, children }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <section className="wrap section">
        <LoadingState text="Đang kiểm tra đăng nhập…" />
      </section>
    );
  }
  if (!session) {
    return (
      <section className="wrap section">
        <EmptyState
          icon={Lock}
          title={title}
          description="Bạn cần đăng nhập để viết và quản lý công thức của mình."
          action={
            <Link className="btn-primary" to="/dang-nhap" state={{ returnTo: location.pathname }}>
              Đăng nhập ngay
            </Link>
          }
        />
      </section>
    );
  }
  return children;
}
