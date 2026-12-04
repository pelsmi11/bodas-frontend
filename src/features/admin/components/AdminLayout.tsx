import { Heart, LogOut } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { NavLink, Outlet } from "react-router-dom";
import { SessionLoading } from "@/features/auth/components";
import { cn } from "@/lib/utils";
import { useAdminLayout } from "../hooks";
import { ADMIN_SECTIONS, CALM } from "../utils/constants";

export const AdminLayout = () => {
  const { restoring, allowed, pathname, logout } = useAdminLayout();

  if (restoring) return <SessionLoading />;
  if (!allowed) return null;

  return (
    <MotionConfig transition={CALM} reducedMotion="user">
      <div className="min-h-dvh bg-background md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="flex items-center justify-between border-b border-border bg-card px-5 py-2 md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:border-b-0 md:border-r md:px-4 md:py-6">
          <span className="flex items-center gap-2 font-display text-2xl italic text-primary md:px-3 md:pb-8">
            <Heart className="size-4 fill-primary" aria-hidden="true" /> Petals
          </span>
          <motion.nav
            layoutRoot
            aria-label="Administración"
            className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:static md:flex md:flex-1 md:flex-col md:gap-1 md:border-0 md:pb-0"
          >
            {ADMIN_SECTIONS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "relative isolate flex min-h-14 flex-col items-center justify-center gap-1 text-xs focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-full md:px-4 md:text-sm",
                    isActive
                      ? "font-medium text-foreground [&_svg]:text-primary"
                      : "text-muted-foreground hover:text-foreground md:hover:bg-muted",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="admin-section"
                        className="absolute inset-x-6 top-0 -z-10 h-0.5 bg-primary md:inset-0 md:h-auto md:bg-secondary"
                        style={{ borderRadius: 9999 }}
                      />
                    )}
                    <Icon className="size-5 md:size-4" aria-hidden="true" /> {label}
                  </>
                )}
              </NavLink>
            ))}
          </motion.nav>
          <button
            type="button"
            className="flex min-h-11 items-center gap-3 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring md:px-4 md:hover:bg-muted"
            onClick={() => void logout()}
          >
            <LogOut className="size-4" aria-hidden="true" /> Cerrar sesión
          </button>
        </aside>
        <main className="mx-auto w-full max-w-5xl px-5 pb-48 pt-8 md:px-10 md:pb-32 md:pt-12">
          <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
};
