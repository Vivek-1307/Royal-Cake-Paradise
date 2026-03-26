import { useEffect, useState } from "react";
import { useNavigate, Link, Outlet, useLocation } from "react-router-dom";
import { Crown, LayoutDashboard, Package, ShoppingBag, Star, Users, LogOut, Menu, X, Ticket, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { verifyAdminSession, adminLogout } from "@/lib/api";
import { toast } from "sonner";

const navItems = [
  { path: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/admin/products", icon: Package, label: "Products" },
  { path: "/admin/orders", icon: ShoppingBag, label: "Orders" },
  { path: "/admin/users", icon: Users, label: "Users" },
  { path: "/admin/reviews", icon: Star, label: "Reviews" },
  { path: "/admin/coupons", icon: Ticket, label: "Coupons" },
  { path: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const isValid = await verifyAdminSession();
        if (!isValid) {
          navigate("/admin/login");
          return;
        }
        setLoading(false);
      } catch (err) {
        toast.error("Access denied. Admin session required.");
        navigate("/admin/login");
      }
    };

    checkAuth();
  }, [navigate]);

  const handleLogout = async () => {
    await adminLogout();
    toast.success("Logged out successfully");
    navigate("/admin/login");
  };

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-rose-400 border-t-transparent rounded-full animate-spin" />
        <p className="font-lato text-sm text-muted-foreground">Verifying admin access...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-muted flex">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-foreground text-primary-foreground flex flex-col transition-transform duration-300",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full gradient-rose flex items-center justify-center">
              <Crown size={18} className="text-white" />
            </div>
            <div>
              <p className="font-playfair font-bold text-sm">Admin Panel</p>
              <p className="font-lato text-xs text-white/50">Royal Cake Paradise</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl font-lato text-sm transition-all",
                location.pathname === path
                  ? "gradient-rose text-white shadow-elegant"
                  : "text-white/70 hover:bg-white/10"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-lato text-sm text-white/70 hover:bg-white/10 w-full transition-all"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 sticky top-0 z-30 shadow-sm">
          <button
            className="md:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="font-playfair font-semibold text-foreground">
            {navItems.find((n) => n.path === location.pathname)?.label || "Admin"}
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/" className="font-lato text-sm text-muted-foreground hover:text-rose transition-colors">
              View Shop
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
