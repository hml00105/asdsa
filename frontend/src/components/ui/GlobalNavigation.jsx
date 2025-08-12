import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "./navigation-menu";
import { useAuth } from "@/context/AuthContext";

// User links (normal users)
const userLinks = [
  { to: "/", label: "Home" },
  { to: "/user-dashboard", label: "Dashboard" },
  { to: "/career-paths", label: "Career Paths" },
];

// Admin links (admin users)
const adminLinks = [
  { to: "/", label: "Home" },
  { to: "/admin", label: "Admin Dashboard" },
  { to: "/career-paths", label: "Career Paths" },
];
// Only guests see Login/Register
const guestLinks = [
  { to: "/", label: "Home" },
  { to: "/login", label: "Login" },
  { to: "/register", label: "Register" },
];

const GlobalNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <nav className="w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between">
          <span className="flex items-center space-x-2 font-bold text-xl mb-2 md:mb-0">
            <span role="img" aria-label="shield">🛡️</span> Cyber Career Guide
          </span>
          <div className="flex items-center justify-center h-8">
            <span className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-primary"></span>
          </div>
        </div>
      </nav>
    );
  }

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // After login, show role-specific navigation
  let links = guestLinks;
  if (user) {
    links = user.role === 'admin' ? adminLinks : userLinks;
  }

  return (
    <nav className="w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between">
        <span className="flex items-center space-x-2 font-bold text-xl mb-2 md:mb-0">
          <span role="img" aria-label="shield">🛡️</span> Cyber Career Guide
        </span>
        <NavigationMenu>
          <NavigationMenuList className="flex space-x-2 md:space-x-6">
            {links.map((link) => (
              <NavigationMenuItem key={link.to}>
                <NavigationMenuLink
                  asChild
                  active={location.pathname === link.to}
                  className={
                    `px-4 py-2 rounded-md transition-colors duration-200 font-medium ` +
                    (location.pathname === link.to
                      ? "bg-primary text-primary-foreground shadow"
                      : "hover:bg-accent hover:text-accent-foreground text-foreground")
                  }
                >
                  <Link to={link.to}>{link.label}</Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
            {user && (
              <NavigationMenuItem>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-md font-medium bg-destructive text-destructive-foreground hover:bg-destructive/80 transition-colors duration-200"
                >
                  Logout
                </button>
              </NavigationMenuItem>
            )}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </nav>
  );
};

export default GlobalNavigation; 