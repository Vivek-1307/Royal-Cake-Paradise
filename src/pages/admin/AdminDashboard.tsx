import { fetchAdminStats, fetchAdminOrders } from "@/lib/api";
import { Package, ShoppingBag, IndianRupee, Clock, CheckCircle, Users, TrendingUp, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Stats {
  products: number;
  orders: number;
  revenue: number;
  pendingOrders: number;
  completedOrders: number;
  users: number;
  cancelledOrders: number;
}

interface Order {
  id: string;
  total_price: number;
  order_status: string;
  created_at: string;
  customer_name: string;
  phone: string;
}

import { useEffect, useState } from "react";

const statusColor: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    products: 0,
    orders: 0,
    revenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    users: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [statsData, ordersData] = await Promise.all([
        fetchAdminStats(),
        fetchAdminOrders()
      ]);

      setStats({
        products: statsData.totalProducts || 0,
        orders: statsData.totalOrders || 0,
        revenue: statsData.totalRevenue || 0,
        pendingOrders: statsData.pendingOrders || 0,
        completedOrders: statsData.completedOrders || 0,
        cancelledOrders: statsData.cancelledOrders || 0,
        users: statsData.totalUsers || 0,
      });

      setRecentOrders((ordersData || []).slice(0, 8));
    } catch (error: any) {
      toast.error("Failed to load dashboard: " + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl h-28 animate-pulse border border-border/50" />
          ))}
        </div>
        <div className="bg-card rounded-2xl h-60 animate-pulse border border-border/50" />
      </div>
    );
  }

  const statCards = [
    { label: "Total Products", value: stats.products, icon: Package, color: "text-rose", bg: "bg-rose-50" },
    { label: "Total Orders", value: stats.orders, icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Total Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: IndianRupee, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Total Users", value: stats.users, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Pending Orders", value: stats.pendingOrders, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Delivered", value: stats.completedOrders, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { label: "Cancelled", value: stats.cancelledOrders, icon: TrendingUp, color: "text-red-500", bg: "bg-red-50" },
    {
      label: "Avg Order Value",
      value: stats.orders > 0 ? `₹${Math.round(stats.revenue / stats.orders).toLocaleString("en-IN")}` : "₹0",
      icon: TrendingUp,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-playfair font-bold text-xl text-foreground">Dashboard Overview</h2>
          <p className="font-lato text-sm text-muted-foreground mt-0.5">Welcome back, Admin 👑</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="font-lato gap-2"
          onClick={() => fetchData(true)}
          disabled={refreshing}
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card rounded-2xl p-5 shadow-card border border-border/50 hover:shadow-elegant transition-shadow">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon size={20} className={color} />
            </div>
            <p className="font-playfair font-bold text-2xl text-foreground">{value}</p>
            <p className="font-lato text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden">
        <div className="p-5 border-b border-border/50 flex items-center justify-between">
          <h2 className="font-playfair font-semibold text-lg">Recent Orders</h2>
          <span className="font-lato text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
            Latest {recentOrders.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full font-lato text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-5 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Order ID</th>
                <th className="text-left px-5 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Customer</th>
                <th className="text-left px-5 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Phone</th>
                <th className="text-left px-5 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Amount</th>
                <th className="text-left px-5 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-muted-foreground font-lato">
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="border-t border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3 text-muted-foreground font-mono text-xs">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="px-5 py-3 font-medium text-foreground">{order.customer_name || "—"}</td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">{order.phone || "—"}</td>
                    <td className="px-5 py-3 font-semibold" style={{ color: "hsl(var(--rose))" }}>
                      ₹{Number(order.total_price).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor[order.order_status] || "bg-muted text-muted-foreground"}`}>
                        {order.order_status || "pending"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground text-xs">
                      {new Date(order.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
