import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const LoginForm = () => {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Login method doesn't return success boolean anymore
      await login(emailOrUsername, password);
      // If we got here, login was successful (no error thrown)
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Login Gagal",
        description: "Email/username atau password salah",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/10">
      <Card className="w-full max-w-md mx-4 shadow-xl">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-3xl font-bold gradient-primary bg-clip-text text-white">
            MBG ERP System
          </CardTitle>
          <CardDescription className="text-lg">
            Makanan Bergizi Gratis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="emailOrUsername" className="text-sm font-medium">
                Email atau Username
              </label>
              <Input
                id="emailOrUsername"
                type="text"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="Masukkan email atau username"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full gradient-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Login..." : "Login"}
            </Button>
          </form>

          {/* <div className="mt-6 text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Demo Accounts:</strong>
            </p>
            <p>Superadmin: superadmin@mbg.com</p>
            <p>Koperasi: operasional@koperasi.com</p>
            <p>Dapur: akunting@dapur002.com</p>
            <p>Supplier: supplier@gmail.com</p>
            <p>Sekolah: sekolah@school1.com</p>
            <p>Password: password123</p>
          </div> */}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginForm;
