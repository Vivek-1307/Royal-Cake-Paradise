import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Shield, User, Mail, Lock, Check } from "lucide-react";
import { verifyAdminSession, updateAdminProfile } from "@/lib/api";

export default function AdminSettings() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const profile = await verifyAdminSession();
                if (profile) {
                    setForm(prev => ({
                        ...prev,
                        name: profile.name || "",
                        email: profile.email || ""
                    }));
                }
            } catch (err) {
                toast.error("Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (form.password && form.password !== form.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setSaving(true);
        try {
            const payload: any = {
                name: form.name,
                email: form.email
            };
            if (form.password) {
                payload.password = form.password;
            }

            await updateAdminProfile(payload);
            toast.success("Settings updated successfully!");
            setForm(prev => ({ ...prev, password: "", confirmPassword: "" }));
        } catch (err: any) {
            toast.error(err.message || "Update failed");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-10 text-center text-muted-foreground">Loading settings...</div>;
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl gradient-rose flex items-center justify-center text-white shadow-elegant">
                    <Shield size={24} />
                </div>
                <div>
                    <h1 className="font-playfair font-bold text-2xl text-foreground">Admin Settings</h1>
                    <p className="font-lato text-sm text-muted-foreground">Update your professional credentials and profile</p>
                </div>
            </div>

            <div className="bg-card rounded-2xl shadow-card border border-border/50 overflow-hidden">
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Name */}
                        <div className="space-y-1.5">
                            <Label className="font-lato text-xs flex items-center gap-2">
                                <User size={12} className="text-rose" /> Full Name
                            </Label>
                            <Input
                                value={form.name}
                                onChange={e => setForm({ ...form, name: e.target.value })}
                                placeholder="Professional Name"
                                className="font-lato"
                            />
                        </div>

                        {/* Email */}
                        <div className="space-y-1.5">
                            <Label className="font-lato text-xs flex items-center gap-2">
                                <Mail size={12} className="text-rose" /> Professional Email
                            </Label>
                            <Input
                                type="email"
                                value={form.email}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                                placeholder="email@royalcakeparadise.com"
                                className="font-lato"
                            />
                        </div>

                        <div className="md:col-span-2 border-t border-border/50 pt-5">
                            <p className="font-playfair font-semibold text-sm mb-4">Change Password</p>
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <Label className="font-lato text-xs flex items-center gap-2">
                                <Lock size={12} className="text-rose" /> New Password
                            </Label>
                            <Input
                                type="password"
                                value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })}
                                placeholder="••••••••"
                                className="font-lato"
                            />
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1.5">
                            <Label className="font-lato text-xs flex items-center gap-2">
                                <Check size={12} className="text-rose" /> Confirm Password
                            </Label>
                            <Input
                                type="password"
                                value={form.confirmPassword}
                                onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                                placeholder="••••••••"
                                className="font-lato"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <Button
                            type="submit"
                            disabled={saving}
                            className="gradient-rose text-white shadow-elegant px-8 font-lato"
                        >
                            {saving ? "Saving..." : "Save Settings"}
                        </Button>
                    </div>
                </form>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
                <Shield size={20} className="text-amber-600 shrink-0" />
                <p className="text-xs text-amber-800 leading-relaxed font-lato">
                    <span className="font-bold">Security Note:</span> These credentials allow full access to your business portal.
                    Use a strong, unique password and never share it. If you change your email, you will need to use the new email for your next login.
                </p>
            </div>
        </div>
    );
}
