import { useEffect, useState } from "react";
import { fetchAdminUsers, deleteAdminUser } from "@/lib/api";
import { toast } from "sonner";
import { User, Mail, Shield, Trash2, Calendar, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface UserProfile {
    id: string;
    name: string | null;
    email: string;
    role: string | null;
    created_at: string;
}

export default function AdminUsers() {
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [deleting, setDeleting] = useState<string | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await fetchAdminUsers();
            setUsers(data || []);
        } catch (error: any) {
            toast.error("Failed to load users: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, email: string) => {
        if (!confirm(`Are you sure you want to delete user "${email}"? This cannot be undone.`)) return;
        setDeleting(id);
        try {
            await deleteAdminUser(id);
            toast.success("User deleted successfully");
            setUsers(prev => prev.filter(u => u.id !== id));
        } catch (error: any) {
            toast.error("Failed to delete user: " + error.message);
        } finally {
            setDeleting(null);
        }
    };

    const filtered = users.filter(u =>
        (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (u.role || "").toLowerCase().includes(search.toLowerCase())
    );

    const admins = filtered.filter(u => u.role === "admin");
    const regularUsers = filtered.filter(u => u.role !== "admin");

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
                <div className="relative max-w-xs w-full">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search users..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Button variant="outline" onClick={fetchUsers} className="font-lato shrink-0">
                    Refresh
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-card rounded-2xl p-4 border border-border/50 shadow-card">
                    <p className="font-lato text-xs text-muted-foreground mb-1">Total Users</p>
                    <p className="font-playfair font-bold text-2xl text-foreground">{users.length}</p>
                </div>
                <div className="bg-card rounded-2xl p-4 border border-border/50 shadow-card">
                    <p className="font-lato text-xs text-muted-foreground mb-1">Admins</p>
                    <p className="font-playfair font-bold text-2xl text-rose">{users.filter(u => u.role === "admin").length}</p>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-card rounded-2xl h-28 animate-pulse border border-border/50" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground font-lato bg-card rounded-2xl border border-border/50">
                    No users found
                </div>
            ) : (
                <>
                    {/* Admins */}
                    {admins.length > 0 && (
                        <div>
                            <h3 className="font-playfair font-semibold text-sm text-muted-foreground mb-3 flex items-center gap-2">
                                <Shield size={14} className="text-rose-400" /> Admin Accounts
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {admins.map(user => (
                                    <UserCard
                                        key={user.id}
                                        user={user}
                                        onDelete={handleDelete}
                                        deleting={deleting}
                                        isAdmin
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Regular users */}
                    {regularUsers.length > 0 && (
                        <div>
                            <h3 className="font-playfair font-semibold text-sm text-muted-foreground mb-3 flex items-center gap-2">
                                <User size={14} /> Registered Users ({regularUsers.length})
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {regularUsers.map(user => (
                                    <UserCard
                                        key={user.id}
                                        user={user}
                                        onDelete={handleDelete}
                                        deleting={deleting}
                                        isAdmin={false}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function UserCard({
    user,
    onDelete,
    deleting,
    isAdmin,
}: {
    user: UserProfile;
    onDelete: (id: string, email: string) => void;
    deleting: string | null;
    isAdmin: boolean;
}) {
    return (
        <div className="bg-card rounded-2xl p-4 shadow-card border border-border/50 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isAdmin ? "gradient-rose" : "bg-muted"}`}>
                    {isAdmin ? (
                        <Shield size={18} className="text-white" />
                    ) : (
                        <User size={18} className="text-muted-foreground" />
                    )}
                </div>
                <div className="min-w-0">
                    <p className="font-playfair font-semibold text-foreground truncate">
                        {user.name || "Unnamed User"}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <Mail size={11} className="text-muted-foreground shrink-0" />
                        <p className="font-lato text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-lato font-medium ${isAdmin ? "bg-rose-100 text-rose-700" : "bg-muted text-muted-foreground"}`}>
                            {user.role || "user"}
                        </span>
                        <div className="flex items-center gap-1 text-muted-foreground">
                            <Calendar size={10} />
                            <span className="font-lato text-xs">
                                {new Date(user.created_at).toLocaleDateString("en-IN")}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {!isAdmin && (
                <button
                    onClick={() => onDelete(user.id, user.email)}
                    disabled={deleting === user.id}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-destructive transition-colors shrink-0 disabled:opacity-50"
                    title="Delete user"
                >
                    {deleting === user.id ? (
                        <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin block" />
                    ) : (
                        <Trash2 size={14} />
                    )}
                </button>
            )}
        </div>
    );
}
