import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  FileBarChart, 
  MessageSquare, 
  UserCircle,
  Building2
} from "lucide-react";

export function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const crLrLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/sections", label: "Sections", icon: Building2 },
    { href: "/students", label: "Students", icon: Users },
    { href: "/attendance", label: "Mark Attendance", icon: CheckSquare },
    { href: "/reports", label: "Reports", icon: FileBarChart },
    { href: "/complaints", label: "Complaints", icon: MessageSquare },
    { href: "/profile", label: "Profile", icon: UserCircle },
  ];

  const studentLinks = [
    { href: "/student-dashboard", label: "My Dashboard", icon: LayoutDashboard },
    { href: "/profile", label: "My Profile", icon: UserCircle },
  ];

  const links = user?.role === "student" ? studentLinks : crLrLinks;

  return (
    <SidebarComponent>
      <SidebarHeader className="h-16 flex items-center px-4 border-b border-sidebar-border bg-sidebar-primary text-sidebar-primary-foreground">
        <div className="flex items-center gap-2 font-bold text-lg w-full">
          <Building2 className="h-6 w-6" />
          <span className="truncate">NEC Portal</span>
        </div>
      </SidebarHeader>
      <SidebarContent className="py-4">
        <SidebarMenu>
          {links.map((link) => {
            const isActive = location === link.href || (location.startsWith(link.href) && link.href !== "/");
            return (
              <SidebarMenuItem key={link.href}>
                <SidebarMenuButton 
                  asChild 
                  isActive={isActive}
                  tooltip={link.label}
                  className="mx-2 my-1"
                >
                  <Link href={link.href} className="flex items-center gap-3">
                    <link.icon className="h-5 w-5" />
                    <span>{link.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex flex-col gap-1 text-sm text-sidebar-foreground/70">
          <span className="font-semibold text-sidebar-foreground truncate">{user?.name}</span>
          <span className="capitalize">{user?.role}</span>
        </div>
      </SidebarFooter>
    </SidebarComponent>
  );
}
