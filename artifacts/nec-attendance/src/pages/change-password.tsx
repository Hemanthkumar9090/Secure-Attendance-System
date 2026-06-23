import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { STUDENTS_KEY, PASSWORDS_KEY, getStudents } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

export default function ChangePasswordPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (!user || user.role !== "student") {
    setLocation("/login");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "destructive" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    const passwords = JSON.parse(localStorage.getItem(PASSWORDS_KEY) || "{}");
    passwords[user.hallTicket!] = newPassword;
    localStorage.setItem(PASSWORDS_KEY, JSON.stringify(passwords));

    const students = getStudents();
    const index = students.findIndex((s: any) => s.hallTicket === user.hallTicket);
    if (index !== -1) {
      students[index].firstLogin = false;
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
    }

    toast({ title: "Password updated successfully" });
    setLocation("/student-dashboard");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-md shadow-lg border-t-4 border-t-primary">
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>
            Welcome, {user.name}! Please set a new password for your account to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">New Password</label>
              <Input 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Confirm Password</label>
              <Input 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full">Update Password</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
