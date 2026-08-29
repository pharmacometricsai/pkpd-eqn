import React from 'react';
import type { Page } from '../types';
import { PillIcon, ListBulletIcon, Cog6ToothIcon, InformationCircleIcon, ShieldCheckIcon } from './Icons';

interface SideBarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems = [
  { page: 'glossary' as Page, icon: ListBulletIcon, label: 'Glossary' },
  { page: 'settings' as Page, icon: Cog6ToothIcon, label: 'Settings' },
  { page: 'about' as Page, icon: InformationCircleIcon, label: 'About' },
  { page: 'privacy' as Page, icon: ShieldCheckIcon, label: 'Privacy' },
];

const NavItem: React.FC<{
  page: Page;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ page, icon: Icon, label, isActive, onClick }) => {
  const baseClasses = "relative group flex justify-center items-center w-12 h-12 rounded-lg transition-colors duration-200";
  const activeClasses = "bg-sky-500 text-white";
  const inactiveClasses = "text-slate-400 hover:bg-slate-700 hover:text-white";

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
      aria-label={label}
    >
      <Icon className="w-6 h-6" />
      <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-xs rounded-md invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-opacity whitespace-nowrap">
        {label}
      </div>
    </button>
  );
};

export const SideBar: React.FC<SideBarProps> = ({ currentPage, onNavigate }) => {
  return (
    <aside className="bg-slate-800 flex flex-col items-center py-4 px-2 space-y-6">
      <div className="bg-white p-1 rounded-lg">
        <img
          src="https://pharmacometrics.ai/assets.favicon/android-chrome-192x192.png"
          className="h-8 w-8"
          alt="Pharmacometrics Logo"
        />
      </div>
      <nav className="flex flex-col items-center space-y-3">
        {navItems.map(item => (
          <NavItem
            key={item.page}
            page={item.page}
            icon={item.icon}
            label={item.label}
            isActive={currentPage === item.page}
            onClick={() => onNavigate(item.page)}
          />
        ))}
      </nav>
    </aside>
  );
};