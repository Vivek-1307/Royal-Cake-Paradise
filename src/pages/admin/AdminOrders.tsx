import { useEffect, useState } from "react";
import { fetchAdminOrders, updateOrderStatus, deleteOrder as apiDeleteOrder } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Trash2, ChevronDown, ChevronUp, RefreshCw, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface OrderItem {
  id: string;
  quantity: number;
  price_at_time_of_order: number;
  products: { product_name: string } | null;
}

interface Order {
  id: string;
  total_price: number;
  order_status: string;
  customer_name: string;
  phone: string;
  address: string;
  created_at: string;
  items?: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
}

const statusOptions = ["pending", "confirmed", "delivered", "cancelled"];
const statusColor: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100  text-blue-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100   text-red-700",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const data = await fetchAdminOrders();
      setOrders(data || []);
    } catch (error: any) {
      toast.error("Failed to load orders: " + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await updateOrderStatus(id, status);
      toast.success(`Order marked as ${status}`);
      setOrders(prev => prev.map(o => o.id === id ? { ...o, order_status: status } : o));
    } catch (error: any) {
      toast.error("Failed to update: " + error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm("Delete this order permanently? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await apiDeleteOrder(id);
      toast.success("Order deleted");
      setOrders(prev => prev.filter(o => o.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (error: any) {
      toast.error("Failed to delete: " + error.message);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = orders.filter(o => {
    const matchStatus = filterStatus === "All" || o.order_status === filterStatus;
    const matchSearch =
      search === "" ||
      (o.customer_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (o.phone || "").includes(search) ||
      o.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {["All", ...statusOptions].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                "px-3 py-1.5 rounded-full text-sm font-lato font-medium transition-all capitalize",
                filterStatus === s
                  ? "gradient-rose text-white shadow-elegant"
                  : "bg-muted text-muted-foreground hover:bg-blush"
              )}
            >
              {s}
              {s !== "All" && (
                <span className="ml-1.5 text-xs opacity-70">
                  ({orders.filter(o => o.order_status === s).length})
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center w-full sm:w-auto">
          <div className="relative flex-1 sm:w-52">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 font-lato text-sm"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="font-lato gap-1.5 shrink-0"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Summary */}
      <p className="font-lato text-xs text-muted-foreground">
        Showing {filtered.length} of {orders.length} orders
      </p>

      {/* Orders */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl h-20 animate-pulse border border-border/50" />
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center py-14 text-muted-foreground font-lato bg-card rounded-2xl border border-border/50">
            No orders found
          </div>
        ) : (
          filtered.map(order => (
            <div key={order.id} className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden">
              {/* Order Row */}
              <div
                className="p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-playfair font-semibold text-sm">{order.customer_name || "Unknown"}</span>
                    <span className="font-lato text-xs text-muted-foreground">{order.phone}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-lato font-medium capitalize ${statusColor[order.order_status] || "bg-muted text-muted-foreground"}`}>
                      {order.order_status || "pending"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="font-lato text-xs text-muted-foreground font-mono">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className="font-lato text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                    <span className="font-playfair font-bold text-rose text-sm">₹{Number(order.total_price).toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={e => { e.stopPropagation(); handleDeleteOrder(order.id); }}
                    disabled={deletingId === order.id}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                    title="Delete order"
                  >
                    {deletingId === order.id
                      ? <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin block" />
                      : <Trash2 size={14} />
                    }
                  </button>
                  {expandedId === order.id ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
                </div>
              </div>

              {/* Expanded Detail */}
              {expandedId === order.id && (
                <div className="px-4 pb-4 border-t border-border/50 pt-4 space-y-4">
                  {/* Address */}
                  {order.address && (
                    <div className="font-lato text-sm">
                      <p className="text-muted-foreground text-xs mb-1">📍 Delivery Address</p>
                      <p className="font-medium">{order.address}</p>
                    </div>
                  )}

                  {/* Items */}
                  {order.items && order.items.length > 0 && (
                    <div>
                      <p className="font-lato text-xs text-muted-foreground mb-2">🛒 Order Items</p>
                      <div className="bg-muted/40 rounded-xl p-3 space-y-2">
                        {order.items.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between font-lato text-sm">
                            <span className="text-foreground">
                              {item.name || "Unknown Product"} × {item.quantity}
                            </span>
                            <span className="font-semibold">
                              ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                            </span>
                          </div>
                        ))}
                        <div className="border-t border-border/50 pt-2 flex justify-between font-lato text-sm font-bold">
                          <span>Total</span>
                          <span className="text-rose">₹{Number(order.total_price).toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Status Update Buttons */}
                  <div>
                    <p className="font-lato text-xs text-muted-foreground mb-2">Update Status</p>
                    <div className="flex gap-2 flex-wrap">
                      {statusOptions.map(s => (
                        <button
                          key={s}
                          onClick={() => updateStatus(order.id, s)}
                          disabled={order.order_status === s || updatingId === order.id}
                          className={cn(
                            "px-3 py-1.5 rounded-xl text-xs font-lato font-medium transition-all border capitalize disabled:opacity-60",
                            order.order_status === s
                              ? "gradient-rose text-white border-transparent"
                              : "border-border hover:border-rose hover:text-rose"
                          )}
                        >
                          {updatingId === order.id && order.order_status !== s ? "..." : `Mark ${s}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
