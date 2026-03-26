import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fetchProducts, addProduct, updateProduct, deleteProduct } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client"; // Kept for image upload only!
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Check, Upload, Image as ImageIcon, RefreshCw, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { categories } from "@/lib/products";

interface Product {
  id: string;
  product_name: string;
  category: string;
  price: number;
  description?: string;
  image_url?: string;
  egg_type: string;
  available: boolean;
  stock_quantity: number;
  weight: string;
}

const emptyForm = {
  name: "",
  category: "Cup Cakes",
  price: "",
  description: "",
  egg_type: "Eggless",
  available: true,
  image_url: "",
  stock_quantity: "0",
  weight: "1/2kg",
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProductsList();
  }, []);

  const fetchProductsList = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts();
      setProducts((data as Product[]) || []);
    } catch (error: any) {
      toast.error("Failed to load products: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    setImageUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `product-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, file, { upsert: true, contentType: file.type });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);

      setForm(prev => ({ ...prev, image_url: publicUrl }));
      toast.success("Image uploaded!");
    } catch (error: any) {
      toast.error("Upload failed: " + error.message);
    } finally {
      setImageUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please select an image file"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5 MB"); return; }
    handleImageUpload(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Product name is required"); return; }
    if (!form.price || Number(form.price) <= 0) { toast.error("Valid price is required"); return; }
    setSaving(true);
    try {
      const payload = {
        product_name: form.name.trim(),
        category: form.category,
        price: parseFloat(form.price),
        description: form.description || null,
        egg_type: form.egg_type,
        available: form.available,
        image_url: form.image_url || null,
        stock_quantity: parseInt(form.stock_quantity) || 0,
        weight: form.weight,
      };

      if (editId) {
        await updateProduct(editId, payload);
        toast.success("Product updated!");
      } else {
        await addProduct(payload);
        toast.success("Product added!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchProductsList();
    } catch (error: any) {
      toast.error("Failed to save: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(id);
      toast.success("Product deleted!");
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (error: any) {
      toast.error("Failed to delete: " + error.message);
    }
  };

  const handleEdit = (p: Product) => {
    setForm({
      name: p.product_name,
      category: p.category,
      price: String(p.price),
      description: p.description || "",
      egg_type: p.egg_type || "Eggless",
      available: p.available,
      image_url: p.image_url || "",
      stock_quantity: String(p.stock_quantity || 0),
      weight: p.weight || "1/2kg",
    });
    setEditId(p.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleAvailability = async (id: string, current: boolean) => {
    try {
      await updateProduct(id, { available: !current });
      setProducts(prev => prev.map(p => p.id === id ? { ...p, available: !current } : p));
      toast.success(!current ? "Product made available" : "Product hidden");
    } catch (error: any) {
      toast.error("Failed: " + error.message);
    }
  };

  const allCategories = ["All", ...categories.filter(c => c !== "All")];

  const filtered = products.filter(p => {
    const matchSearch =
      search === "" ||
      p.product_name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "All" || p.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-2 items-center w-full sm:w-auto">
          <div className="relative flex-1 sm:w-52">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 font-lato text-sm"
            />
          </div>
          <select
            value={filterCat}
            onChange={e => setFilterCat(e.target.value)}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm font-lato shrink-0"
          >
            {allCategories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex gap-2 shrink-0">
          <Button variant="outline" size="sm" className="font-lato gap-1.5" onClick={fetchProductsList}>
            <RefreshCw size={13} />
          </Button>
          <Button
            onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); }}
            className="gradient-rose text-white shadow-elegant font-lato gap-2"
          >
            <Plus size={16} />
            Add Product
          </Button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-card rounded-2xl p-5 shadow-elegant border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-playfair font-semibold">{editId ? "Edit Product" : "Add New Product"}</h2>
            <button onClick={() => { setShowForm(false); setEditId(null); }}><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Product Name *</Label>
              <Input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Chocolate Dream Cake"
                required maxLength={200}
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Category *</Label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm font-lato"
              >
                {categories.filter(c => c !== "All").map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Price (₹) *</Label>
              <Input
                type="number"
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
                placeholder="0"
                required min="0" step="0.01"
              />
            </div>

            {/* Stock */}
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Stock Quantity</Label>
              <Input
                type="number"
                value={form.stock_quantity}
                onChange={e => setForm({ ...form, stock_quantity: e.target.value })}
                placeholder="0" min="0"
              />
            </div>

            {/* Weight */}
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Standard Weight (Kg)</Label>
              <select
                value={form.weight}
                onChange={e => setForm({ ...form, weight: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm font-lato"
              >
                <option value="1/2kg">1/2kg</option>
                <option value="1kg">1kg</option>
                <option value="2kg">2kg</option>
              </select>
            </div>

            {/* Egg Type */}
            <div className="space-y-1.5">
              <Label className="font-lato text-xs">Egg Type</Label>
              <select
                value={form.egg_type}
                onChange={e => setForm({ ...form, egg_type: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm font-lato"
              >
                <option value="Eggless">Eggless</option>
              </select>
            </div>

            {/* Available */}
            <div className="flex items-center gap-2 self-end pb-1">
              <input
                type="checkbox"
                id="available"
                checked={form.available}
                onChange={e => setForm({ ...form, available: e.target.checked })}
                className="w-4 h-4 accent-rose-500"
              />
              <Label htmlFor="available" className="font-lato text-sm cursor-pointer">Available / Visible</Label>
            </div>

            {/* Description */}
            <div className="sm:col-span-2 space-y-1.5">
              <Label className="font-lato text-xs">Description</Label>
              <Textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Product description"
                rows={2} maxLength={500}
              />
            </div>

            {/* Image Section */}
            <div className="sm:col-span-2 p-4 bg-muted/30 rounded-xl border border-border/50 space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <ImageIcon size={16} className="text-rose" />
                <Label className="font-lato text-xs font-bold uppercase tracking-wider">Product Image</Label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Upload Button */}
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Option A: Upload File</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="image-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full font-lato gap-2 h-12 border-dashed border-rose/30 hover:border-rose/60 hover:bg-rose/5"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={imageUploading}
                  >
                    {imageUploading
                      ? <><span className="w-4 h-4 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" /> Uploading...</>
                      : <><Upload size={14} /> Click to Upload Image</>
                    }
                  </Button>
                </div>

                {/* OR paste URL */}
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold">Option B: Paste Image URL</p>
                  <Input
                    value={form.image_url}
                    onChange={e => setForm({ ...form, image_url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    className="font-lato text-sm h-12"
                  />
                </div>
              </div>

              {/* Preview */}
              {form.image_url && (
                <div className="flex items-center gap-4 p-2 bg-background rounded-lg border border-border">
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-border shrink-0">
                    <img src={form.image_url} alt="preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] font-bold text-rose uppercase mb-1">Image Preview</p>
                    <p className="text-[10px] text-muted-foreground truncate">{form.image_url}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setForm({ ...form, image_url: "" })}
                      className="text-destructive h-7 px-2 text-[10px] mt-2"
                    >
                      Clear Image
                    </Button>
                  </div>
                </div>
              )}
              <p className="font-lato text-[10px] text-muted-foreground">
                <span className="font-bold text-amber-500">Tip:</span> Professional bakery photos (1:1 ratio) look best. You can find beautiful images on Unsplash or Pexels.
              </p>
            </div>

            {/* Buttons */}
            <div className="sm:col-span-2 flex gap-3">
              <Button type="submit" disabled={saving || imageUploading} className="gradient-rose text-white shadow-elegant font-lato gap-2">
                <Check size={16} />
                {saving ? "Saving..." : editId ? "Update Product" : "Add Product"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => { setShowForm(false); setEditId(null); }}
                className="font-lato"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Summary */}
      <p className="font-lato text-xs text-muted-foreground">
        {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
      </p>

      {/* Products Table */}
      <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full font-lato text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Image</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Details</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Category</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Specs</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Price</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={7} className="p-3"><div className="h-5 bg-muted rounded animate-pulse" /></td></tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-muted-foreground">No products found</td></tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.id} className="border-t border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-2.5">
                      {p.image_url
                        ? <img src={p.image_url} alt={p.product_name} className="w-10 h-10 rounded-lg object-cover border border-border" />
                        : <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center"><ImageIcon size={14} className="text-muted-foreground" /></div>
                      }
                    </td>
                    <td className="px-4 py-2.5 font-medium text-foreground max-w-[200px]">
                      <p className="truncate font-bold">{p.product_name}</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-1">{p.description || "No description"}</p>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      <span className="px-2 py-0.5 bg-muted rounded text-[10px] font-bold">{p.category}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] font-bold text-amber-600">Weight: {p.weight || '1/2kg'}</span>
                        <span className="text-[10px] font-bold text-blue-600">Egg: {p.egg_type}</span>
                        <span className="text-[10px] font-bold text-green-600">Stock: {p.stock_quantity ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-bold text-rose">₹{p.price}</td>
                    <td className="px-4 py-2.5">
                      <button
                        onClick={() => toggleAvailability(p.id, p.available)}
                        className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer hover:opacity-80 uppercase tracking-tighter",
                          p.available ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        )}
                      >
                        {p.available ? "Visible" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex gap-1 justify-end">
                        <Link
                          to={`/product/${p.id}`}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title="View on Website"
                          target="_blank"
                        >
                          <Search size={14} />
                        </Link>
                        <button
                          onClick={() => handleEdit(p)}
                          className="p-1.5 rounded-lg hover:bg-blush text-muted-foreground hover:text-rose transition-colors"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.product_name)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div >
  );
}
