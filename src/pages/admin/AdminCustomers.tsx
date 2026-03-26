import { fetchAdminCustomers } from "@/lib/api";
import { toast } from "sonner";
import { User, Phone, MapPin, Mail, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  email?: string | null;
  created_at: string | null;
}

import { useEffect, useState } from "react";

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const getCustomers = async () => {
      try {
        const data = await fetchAdminCustomers();
        if (data) setCustomers(data);
      } catch (error: any) {
        toast.error("Failed to load customers: " + error.message);
      } finally {
        setLoading(false);
      }
    };
    getCustomers();
  }, []);

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    (c.email || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="relative max-w-xs">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search customers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card rounded-2xl h-28 animate-pulse border border-border/50" />
          ))
        ) : filtered.length === 0 ? (
          <div className="col-span-2 text-center py-10 text-muted-foreground font-lato">No customers found</div>
        ) : filtered.map(c => (
          <div key={c.id} className="bg-card rounded-2xl p-4 shadow-card border border-border/50">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full gradient-rose flex items-center justify-center shrink-0">
                <User size={18} className="text-white" />
              </div>
              <div>
                <p className="font-playfair font-semibold text-foreground">{c.name}</p>
                <p className="font-lato text-xs text-muted-foreground">
                  {c.created_at ? new Date(c.created_at).toLocaleDateString("en-IN") : "—"}
                </p>
              </div>
            </div>
            <div className="space-y-1.5 font-lato text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone size={13} className="text-rose-400 shrink-0" />
                <a href={`tel:${c.phone}`} className="hover:text-rose transition-colors">{c.phone}</a>
              </div>
              {c.email && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail size={13} className="text-rose-400 shrink-0" />
                  <span className="truncate">{c.email}</span>
                </div>
              )}
              <div className="flex items-start gap-2 text-muted-foreground">
                <MapPin size={13} className="text-rose-400 shrink-0 mt-0.5" />
                <span>{c.address}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
