import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Crown, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { adminLogin, verifyAdminSession } from '@/lib/api';

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in as admin
  useEffect(() => {
    const checkSession = async () => {
      try {
        const isValid = await verifyAdminSession();
        if (isValid) {
          navigate("/admin/dashboard");
        }
      } catch (err) {
        // Not logged in or invalid token
      }
    };
    checkSession();
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Please enter email and password");
      return;
    }
    setLoading(true);
    try {
      const response = await adminLogin({ email: email.trim(), password });

      if (response && response.token) {
        toast.success("Welcome back, Admin! 🎂");
        navigate("/admin/dashboard");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (err: any) {
      toast.error(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full gradient-rose flex items-center justify-center mx-auto mb-4 shadow-elegant">
            <Crown size={28} className="text-white" />
          </div>
          <h1 className="font-playfair text-2xl font-bold text-foreground">Admin Login</h1>
          <p className="font-lato text-muted-foreground text-sm mt-1">Royal Cake Paradise</p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="bg-card rounded-2xl p-6 shadow-elegant border border-border/50 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-lato flex items-center gap-2">
              <Mail size={14} className="text-rose-400" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vivek1307ktm@gmail.com"
              required
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-lato flex items-center gap-2">
              <Lock size={14} className="text-rose-400" />
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                autoComplete="current-password"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full gradient-rose text-white shadow-elegant font-lato mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Verifying...
              </span>
            ) : "Login to Admin Dashboard"}
          </Button>

          <p className="text-center text-xs text-muted-foreground font-lato pt-2">
            Secured with Local Authentication API
          </p>
        </form>
      </div>
    </div>
  );
}
