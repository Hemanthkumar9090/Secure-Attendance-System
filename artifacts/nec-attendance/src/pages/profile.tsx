import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { PASSWORDS_KEY } from "@/lib/storage";
import { UserCircle, KeyRound, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    
    if (newPassword.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    if (user?.role === "student") {
      const passwords = JSON.parse(localStorage.getItem(PASSWORDS_KEY) || "{}");
      const actualCurrent = passwords[user.hallTicket!] || user.hallTicket;
      
      if (currentPassword !== actualCurrent) {
        toast({ title: "Incorrect current password", variant: "destructive" });
        return;
      }
      
      passwords[user.hallTicket!] = newPassword;
      localStorage.setItem(PASSWORDS_KEY, JSON.stringify(passwords));
      toast({ title: "Password updated successfully" });
      
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      toast({ title: "Admin passwords are hardcoded in this demo version", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardContent className="pt-6 flex flex-col items-center text-center">
            <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <UserCircle className="h-16 w-16 text-primary" />
            </div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-muted-foreground uppercase text-sm mt-1 flex items-center gap-1">
              <ShieldCheck className="h-4 w-4" />
              {user?.role}
            </p>
            {user?.role === "student" && (
              <div className="mt-4 w-full pt-4 border-t">
                <div className="grid grid-cols-2 text-sm gap-2">
                  <div className="text-left font-medium text-muted-foreground">Hall Ticket</div>
                  <div className="text-right font-bold">{user.hallTicket}</div>
                  <div className="text-left font-medium text-muted-foreground">Section</div>
                  <div className="text-right font-bold">{user.section}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5" /> Change Password</CardTitle>
            <CardDescription>Keep your account secure by updating your password regularly.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <label className="text-sm font-medium">Current Password</label>
                <Input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">New Password</label>
                <Input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Confirm New Password</label>
                <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
              </div>
              <Button type="submit">Update Password</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
