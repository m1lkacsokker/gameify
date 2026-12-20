import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  MessageSquare,
  Calendar,
  FileText,
  Settings,
  Shield,
  Users,
  User,
  ChevronDown,
  Menu,
  X,
  Building2,
} from 'lucide-react';
import { GameIfyLogo } from './GameIfyLogo';
import { useApp } from '../context/AppContext';
import { DemoRole } from '../types';

const ROLE_META: Record<
  DemoRole,
  { label: string; shortLabel: string; icon: React.ReactNode; description: string }
> = {
  player: {
    label: 'Player View',
    shortLabel: 'Player',
    icon: <User className="w-3.5 h-3.5" />,
    description: 'Edit CV, sync stats, upload clips',
  },
  scout: {
    label: 'Scout / Team',
    shortLabel: 'Scout',
    icon: <Users className="w-3.5 h-3.5" />,
    description: 'Filter talent, shortlist & invite',
  },
  admin: {
    label: 'Admin View',
    shortLabel: 'Admin',
    icon: <Shield className="w-3.5 h-3.5" />,
    description: 'Verify APIs & moderate clips',
  },
};

export const Navbar: React.FC = () => {
  const { state, currentPlayer, currentTeam, setRole } = useApp();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setRoleMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRoleMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const unreadMessages = state.threads.reduce((acc, t) => acc + t.unreadCount, 0);
  const pendingTryouts = state.tryouts.filter((t) => t.status === 'Pending').length;
  const openModeration =
    state.verificationRequests.filter((v) => v.status === 'Pending').length +
    state.flaggedClips.filter((f) => f.status === 'Open').length;

  const navItems = [
    { to: '/discover', label: 'Discover', icon: Compass },
    {
      to: '/dashboard',
      label: state.role === 'admin' ? 'Moderation' : 'Dashboard',
      icon: state.role === 'admin' ? Shield : LayoutDashboard,
      badge: state.role === 'admin' && openModeration > 0 ? openModeration : undefined,
    },
    ...(state.role === 'player'
      ? [
          {
            to: `/players/${currentPlayer.handle}`,
            label: 'My Profile',
            icon: User,
          },
          {
            to: `/cv/${currentPlayer.handle}`,
            label: 'My CV',
            icon: FileText,
          },
        ]
      : [
          {
            to: `/teams/${currentTeam.slug}`,
            label: 'Team',
            icon: Building2,
          },
        ]),
    {
      to: '/messages',
      label: 'Messages',
      icon: MessageSquare,
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    {
      to: '/calendar',
      label: 'Calendar',
      icon: Calendar,
      badge: pendingTryouts > 0 ? pendingTryouts : undefined,
    },
  ];

  const activeRoleMeta = ROLE_META[state.role];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Brand + Nav */}
        <div className="flex items-center gap-6 min-w-0">
          <Link to="/" className="shrink-0 focus-visible:rounded">
            <GameIfyLogo size="md" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-elevated text-text-primary border border-border-hover'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5 opacity-80" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono-num font-semibold bg-accent/15 text-accent border border-accent/30">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Right: Demo Role Switcher + Settings + Mobile toggle */}
        <div className="flex items-center gap-2.5">
          {/* Demo Role Switcher */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setRoleMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={roleMenuOpen}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-accent/30 bg-accent/10 hover:bg-accent/15 text-text-primary text-xs font-medium transition-colors duration-150"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
              <span className="text-accent">{activeRoleMeta.icon}</span>
              <span className="hidden sm:inline">{activeRoleMeta.label}</span>
              <span className="sm:hidden">{activeRoleMeta.shortLabel}</span>
              <span className="hidden xl:inline text-text-secondary font-normal">
                ·{' '}
                {state.role === 'player'
                  ? currentPlayer.handle
                  : state.role === 'scout'
                  ? currentTeam.abbr
                  : 'Mod'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-text-secondary" />
            </button>

            {roleMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 bg-surface border border-border rounded-lg p-1.5 shadow-xl z-50"
              >
                <div className="px-2.5 py-1.5 border-b border-border mb-1">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-text-muted">
                    Demo Perspective
                  </p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Instant role switch · No login required
                  </p>
                </div>
                {(['player', 'scout', 'admin'] as DemoRole[]).map((r) => {
                  const meta = ROLE_META[r];
                  const active = state.role === r;
                  const persona =
                    r === 'player'
                      ? `${currentPlayer.displayName} (${currentPlayer.handle})`
                      : r === 'scout'
                      ? `${currentTeam.name} · ${currentTeam.scoutName}`
                      : 'Trust & Safety · Moderation';
                  return (
                    <button
                      key={r}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setRole(r);
                        setRoleMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-md flex items-start gap-2.5 transition-colors ${
                        active
                          ? 'bg-accent/10 border border-accent/30 text-text-primary'
                          : 'hover:bg-elevated text-text-secondary border border-transparent'
                      }`}
                    >
                      <span className={`mt-0.5 ${active ? 'text-accent' : 'text-text-muted'}`}>
                        {meta.icon}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-text-primary">
                            {meta.label}
                          </span>
                          {active && (
                            <span className="text-[10px] font-mono-num text-accent">ACTIVE</span>
                          )}
                        </div>
                        <p className="text-[11px] text-text-secondary truncate">{persona}</p>
                        <p className="text-[10px] text-text-muted mt-0.5">{meta.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <NavLink
            to="/settings"
            aria-label="Settings"
            className={({ isActive }) =>
              `p-2 rounded-md border transition-colors duration-150 ${
                isActive
                  ? 'bg-elevated border-border-hover text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary hover:bg-surface'
              }`
            }
          >
            <Settings className="w-4 h-4" />
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-surface px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium ${
                    isActive
                      ? 'bg-elevated text-text-primary border border-border-hover'
                      : 'text-text-secondary hover:text-text-primary hover:bg-elevated/60'
                  }`
                }
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono-num bg-accent/15 text-accent">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium ${
                isActive
                  ? 'bg-elevated text-text-primary border border-border-hover'
                  : 'text-text-secondary hover:text-text-primary'
              }`
            }
          >
            <Settings className="w-4 h-4" />
            Settings &amp; Profile
          </NavLink>
        </div>
      )}
    </header>
  );
};
