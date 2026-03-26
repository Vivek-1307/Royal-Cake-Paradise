import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Trash2, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchAdminCoupons, createCoupon, updateCouponStatus, deleteCoupon } from "@/lib/api";

interface Coupon {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

const emptyForm = {
  code: "",
  discount_type: "percentage",
  discount_value: "",
  min_order_amount: "0",
  max_uses: "",
  is_active: true,
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminCoupons();
      setCoupons(data || []);
    } catch (err: any) {
      toast.error("Failed to load coupons: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.discount_value) { toast.error("Fill required fields"); return; }
    setSaving(true);
    try {
      await createCoupon({
        code: form.code.toUpperCase().trim(),
        discount_type: form.discount_type,
        discount_value: parseFloat(form.discount_value),
        min_order_amount: parseFloat(form.min_order_amount) || 0,
        max_uses: form.max_uses ? parseInt(form.max_uses) : null,
        is_active: form.is_active,
      });
      toast.success("Coupon created!");
      setShowForm(false);
      setForm(emptyForm);
      fetchCoupons();
    } catch (err: any) {
      toast.error(err.message || "Failed to create coupon");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await updateCouponStatus(id, { is_active: !current });
      toast.success(current ? "Coupon deactivated" : "Coupon activated");
      fetchCoupons();
    } catch (err: any) {
      toast.error("Update failed: " + err.message);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Delete coupon "${code}"?`)) return;
    try {
      await deleteCoupon(id);
      toast.success("Deleted!");
      fetchCoupons();
    } catch (err: any) {
      toast.error("Delete failed: " + err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-playfair font-semibold text-lg">Coupons</h2>
        <Button onClick={() => { setShowForm(true); setForm(emptyForm); }} className="gradient-rose text-white shadow-elegant font-lato gap-2">
          <Plus size={16} /> Add Coupon
        </Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-2xl p-5 shadow-elegant border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-playfair font-semibold">New Coupon</h3>
            <button onClick={() => setShowForm(false)}><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Code *</Label>
              <Input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="WELCOME10" required maxLength={50} />
            </div>
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Discount Type</Label>
              <select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm font-lato">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Discount Value *</Label>
              <Input type="number" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} placeholder="10" required min="0" />
            </div>
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Min Order Amount (₹)</Label>
              <Input type="number" value={form.min_order_amount} onChange={e => setForm({ ...form, min_order_amount: e.target.value })} placeholder="0" min="0" />
            </div>
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Max Uses (empty = unlimited)</Label>
              <Input type="number" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })} placeholder="Unlimited" min="1" />
            </div>
            <div className="flex items-center gap-2 self-end">
              <input type="checkbox" id="coupon-active" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} />
              <Label htmlFor="coupon-active" className="font-lato text-sm cursor-pointer">Active</Label>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <Button type="submit" disabled={saving} className="gradient-rose text-white shadow-elegant font-lato gap-2">
                <Check size={16} /> {saving ? "Creating..." : "Create Coupon"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="font-lato">Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full font-lato text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="text-left p-3 text-muted-foreground font-medium">Code</th>
                <th className="text-left p-3 text-muted-foreground font-medium">Discount</th>
                <th className="text-left p-3 text-muted-foreground font-medium">Min Order</th>
                <th className="text-left p-3 text-muted-foreground font-medium">Used</th>
                <th className="text-left p-3 text-muted-foreground font-medium">Status</th>
                <th className="text-left p-3 text-muted-foreground font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="p-3"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
                ))
              ) : coupons.map(c => (
                <tr key={c.id} className="border-t border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-semibold font-mono">{c.code}</td>
                  <td className="p-3 text-rose font-semibold">
                    {c.discount_type === "percentage" ? `${c.discount_value}% ` : `₹${c.discount_value} `}
                  </td>
                  <td className="p-3 text-muted-foreground">₹{c.min_order_amount}</td>
                  <td className="p-3 text-muted-foreground">{c.used_count}{c.max_uses ? `/ ${c.max_uses} ` : ""}</td>
                  <td className="p-3">
                    <button onClick={() => toggleActive(c.id, c.is_active)}>
                      <span className={cn("px-2 py-0.5 rounded-full text-xs cursor-pointer", c.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
                        {c.is_active ? "Active" : "Inactive"}
                      </span>
                    </button>
                  </td>
                  <td className="p-3">
                    <button onClick={() => handleDelete(c.id, c.code)} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && coupons.length === 0 && (
            <div className="text-center py-10 text-muted-foreground font-lato">No coupons yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
