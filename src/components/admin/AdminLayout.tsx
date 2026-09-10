import React, { useState } from 'react';
import {
  LayoutDashboard,
  MapPin,
  CalendarDays,
  Bed,
  CreditCard,
  Users,
  Image,
  Star,
  Settings,
  User,
  LogOut,
  Compass,
  ArrowLeft,
  Menu,
  X,
  FileCheck
} from 'lucide-react';
import { AdminUser, WebsiteSettings } from '../../types';

export type AdminTab =
  | 'dashboard'
  | 'destinations'
  | 'packages'
  | 'accommodations'
  | 'bookings'
  | 'customers'
  | 'payments'
  | 'gallery'
  | 'reviews'
  | 'settings'
  | 'profile';

interface AdminLayoutProps {
  user: AdminUser;
  settings: WebsiteSettings;
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => void;
  onExitToWebsite: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  user,
  settings,
  activeTab,
  onSelectTab,
  onLogout,
  onExitToWebsite,
  children
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'destinations', label: 'Destinations', icon: <MapPin className="w-4 h-4" /> },
    { id: 'packages', label: 'Tour Packages', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'accommodations', label: 'Accommodations', icon: <Bed className="w-4 h-4" /> },
    { id: 'bookings', label: 'Bookings', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'payments', label: 'PayHero Payments', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery Photos', icon: <Image className="w-4 h-4" /> },
    { id: 'reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
    { id: 'settings', label: 'Website Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'profile', label: 'Admin Profile', icon: <User className="w-4 h-4" /> },
  ];

  const handleTabClick = (tab: AdminTab) => {
    onSelectTab(tab);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-stone-900 border-b border-stone-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white font-bold">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-bold text-white font-serif text-sm">
            {settings.company_name || 'Safari Bora'} Admin
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={onExitToWebsite}
            className="px-2.5 py-1.5 rounded-lg bg-stone-800 text-stone-300 text-xs hover:text-white"
          >
            Live Site
          </button>
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-lg text-stone-400 hover:text-white bg-stone-800"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileSidebarOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 bg-stone-900 border-r border-stone-800 flex flex-col justify-between shrink-0 z-30`}
      >
        <div>
          {/* Admin Brand */}
          <div className="p-6 border-b border-stone-800 hidden lg:flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-white text-base font-serif">
                {settings.company_name || 'Safari Bora'}
              </h2>
              <span className="text-[11px] text-amber-500 font-medium">Administration</span>
            </div>
          </div>

          {/* Quick Exit to Website */}
          <div className="px-4 pt-4 hidden lg:block">
            <button
              onClick={onExitToWebsite}
              className="w-full px-3 py-2 rounded-xl bg-stone-800/80 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-semibold flex items-center justify-center space-x-2 border border-stone-700/60 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Public Website</span>
            </button>
          </div>

          {/* Nav list */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                id={`admin-nav-${item.id}`}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-amber-600 text-white font-semibold shadow'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* User Footer in Sidebar */}
        <div className="p-4 border-t border-stone-800 bg-stone-950/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-full bg-stone-800 text-amber-400 flex items-center justify-center font-bold text-xs border border-stone-700">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <span className="block text-xs font-semibold text-white truncate">
                  {user.username}
                </span>
                <span className="block text-[10px] text-stone-400 truncate">
                  {user.email}
                </span>
              </div>
            </div>

            <button
              onClick={onLogout}
              id="admin-logout-btn"
              title="Logout"
              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-400 hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
        {children}
      </main>
    </div>
  );
};
