import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, Building2,
  FolderKanban, CheckSquare, ClipboardList, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import styles from './Sidebar.module.css';

interface NavItem {
  to: string;
  icon: LucideIcon;
  label: string;
  color: string;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/',            icon: LayoutDashboard, label: 'Dashboard',   color: '#4F7FFF' },
  { to: '/departments', icon: Building2,       label: 'Departments', color: '#06B6D4' },
  { to: '/employees',   icon: Users,           label: 'Employees',   color: '#10B981' },
  { to: '/projects',    icon: FolderKanban,    label: 'Projects',    color: '#F59E0B' },
  { to: '/tasks',       icon: CheckSquare,     label: 'Tasks',       color: '#EC4899' },
  { to: '/assignments', icon: ClipboardList,   label: 'Assignments', color: '#7C3AED' },
];

const Sidebar: React.FC = () => {
  const location = useLocation();

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <motion.div
          
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
        >
       
        </motion.div>
        <div>
          <div className={styles.logoName}>Hiiiiiiii</div>
          <div className={styles.logoSub}>Management Suite</div>
        </div>
      </div>

      <div className={styles.divider} />

      {/* Nav */}
      <nav className={styles.nav}>
       
        {NAV_ITEMS.map(({ to, icon: Icon, label, color }) => {
          const active = to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(to);
          return (
            <NavLink key={to} to={to} className={styles.navItem} data-active={active}>
              {active && (
                <motion.span
                  className={styles.activeBar}
                  layoutId="sidebarActiveBar"
                  style={{ background: color }}
                />
              )}
              <span className={styles.navIcon} style={active ? { color } : {}}>
                <Icon size={17} strokeWidth={1.9} />
              </span>
              <span className={styles.navLabel}>{label}</span>
              {active && (
                <span className={styles.activeDot} style={{ background: color }} />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className={styles.footer}>
        <span className={styles.statusDot} />
        <div>
          <div className={styles.statusText}>API Connected</div>
          <div className={styles.statusSub}>localhost:8081</div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
