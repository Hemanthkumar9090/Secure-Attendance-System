import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, User, KeyRound } from "lucide-react";
import { getStudents, PASSWORDS_KEY } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (role: "cr" | "lr" | "student", e: React.FormEvent) => {
    e.preventDefault();
    
    if (role === "cr") {
      if (username === "cr" && password === "cr123") {
        login({ role: "cr", name: "Class Representative" });
        setLocation("/dashboard");
      } else {
        toast({ title: "Invalid credentials", variant: "destructive" });
      }
    } else if (role === "lr") {
      if (username === "lr" && password === "lr123") {
        login({ role: "lr", name: "Lady Representative" });
        setLocation("/dashboard");
      } else {
        toast({ title: "Invalid credentials", variant: "destructive" });
      }
    } else if (role === "student") {
      const students = getStudents();
      const student = students.find((s: any) => s.hallTicket === username.toUpperCase());
      
      if (!student) {
        toast({ title: "Student not found", variant: "destructive" });
        return;
      }
      
      const passwords = JSON.parse(localStorage.getItem(PASSWORDS_KEY) || "{}");
      const currentPassword = passwords[student.hallTicket] || student.hallTicket;
      
      if (password === currentPassword) {
        login({ 
          role: "student", 
          hallTicket: student.hallTicket, 
          name: student.name,
          section: student.section
        });
        
        if (student.firstLogin || password === student.hallTicket) {
          setLocation("/change-password");
        } else {
          setLocation("/student-dashboard");
        }
      } else {
        toast({ title: "Invalid password", variant: "destructive" });
      }
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4">
            <Building2 className="text-primary-foreground h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">NEC Portal</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Narasaraopet Engineering College</p>
          <p className="text-sm font-medium text-primary mt-1">IV B.Tech I Sem CSE</p>
        </div>

        <Card className="shadow-lg border-t-4 border-t-primary">
          <CardHeader>
            <CardTitle>Welcome Back</CardTitle>
            <CardDescription>Sign in to access the attendance command center.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="student" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="student">Student</TabsTrigger>
                <TabsTrigger value="cr">CR</TabsTrigger>
                <TabsTrigger value="lr">LR</TabsTrigger>
              </TabsList>
              
              <TabsContent value="student">
                <form onSubmit={(e) => handleLogin("student", e)} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Hall Ticket</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        placeholder="e.g. 23471A0504" 
                        className="pl-9 uppercase" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="password" 
                        className="pl-9" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full">Sign In as Student</Button>
                </form>
              </TabsContent>

              <TabsContent value="cr">
                <form onSubmit={(e) => handleLogin("cr", e)} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">CR Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        placeholder="cr" 
                        className="pl-9" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="password" 
                        className="pl-9" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full">Sign In as CR</Button>
                </form>
              </TabsContent>

              <TabsContent value="lr">
                <form onSubmit={(e) => handleLogin("lr", e)} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">LR Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        placeholder="lr" 
                        className="pl-9" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="password" 
                        className="pl-9" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full">Sign In as LR</Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
