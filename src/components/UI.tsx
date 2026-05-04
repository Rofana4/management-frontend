import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Loader2 } from 'lucide-react';
import type { BadgeColor, ButtonVariant, ButtonSize } from '../types';
import styles from './UI.module.css';

// ─── Button ───────────────────────────────────────────────────────────────────
interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  loading?: boolean;
}
export const Btn: React.FC<BtnProps> = ({
  children, variant = 'primary', size = 'md', icon, loading, ...props
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const MotionBtn = motion.button as any;
  return (
    <MotionBtn
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`${styles.btn} ${styles[`btn_${variant}`]} ${styles[`btn_${size}`]}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <Loader2 size={14} className={styles.spin} /> : icon}
      {children}
    </MotionBtn>
  );
};

// ─── Badge ────────────────────────────────────────────────────────────────────
interface BadgeProps { children: React.ReactNode; color?: BadgeColor; }
export const Badge: React.FC<BadgeProps> = ({ children, color = 'blue' }) => (
  <span className={`${styles.badge} ${styles[`badge_${color}`]}`}>{children}</span>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: number;
}
export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, width = 480 }) => (
  <AnimatePresence>
    {open && (
      <>
        <motion.div className={styles.overlay}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div className={styles.modal} style={{ maxWidth: width }}
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        >
          <div className={styles.modalHeader}>
            <h3 className={styles.modalTitle}>{title}</h3>
            <button className={styles.closeBtn} onClick={onClose}><X size={16} /></button>
          </div>
          <div className={styles.modalBody}>{children}</div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// ─── Input ────────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}
export const Input: React.FC<InputProps> = ({ label, error, ...props }) => (
  <div className={styles.field}>
    {label && <label className={styles.label}>{label}</label>}
    <input className={`${styles.input} ${error ? styles.inputError : ''}`} {...props} />
    {error && <span className={styles.errorMsg}>{error}</span>}
  </div>
);

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}
export const Select: React.FC<SelectProps> = ({ label, error, children, ...props }) => (
  <div className={styles.field}>
    {label && <label className={styles.label}>{label}</label>}
    <select className={`${styles.input} ${styles.select} ${error ? styles.inputError : ''}`} {...props}>
      {children}
    </select>
    {error && <span className={styles.errorMsg}>{error}</span>}
  </div>
);

// ─── Textarea ─────────────────────────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}
export const Textarea: React.FC<TextareaProps> = ({ label, error, ...props }) => (
  <div className={styles.field}>
    {label && <label className={styles.label}>{label}</label>}
    <textarea className={`${styles.input} ${styles.textarea} ${error ? styles.inputError : ''}`} {...props} />
    {error && <span className={styles.errorMsg}>{error}</span>}
  </div>
);

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
interface ConfirmProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
  loading?: boolean;
}
export const Confirm: React.FC<ConfirmProps> = ({ open, onClose, onConfirm, message, loading }) => (
  <Modal open={open} onClose={onClose} title="Confirm Delete" width={380}>
    <div className={styles.confirmBody}>
      <div className={styles.confirmIcon}><AlertTriangle size={28} /></div>
      <p className={styles.confirmMsg}>{message ?? 'Are you sure? This cannot be undone.'}</p>
      <div className={styles.confirmActions}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn variant="danger" onClick={onConfirm} loading={loading}>Delete</Btn>
      </div>
    </div>
  </Modal>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
interface EmptyProps {
  icon?: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  title: string;
  sub?: string;
}
export const Empty: React.FC<EmptyProps> = ({ icon: Icon, title, sub }) => (
  <motion.div className={styles.empty} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    {Icon && <div className={styles.emptyIcon}><Icon size={36} strokeWidth={1} /></div>}
    <div className={styles.emptyTitle}>{title}</div>
    {sub && <div className={styles.emptySub}>{sub}</div>}
  </motion.div>
);

// ─── Page Header ──────────────────────────────────────────────────────────────
interface PageHeaderProps {
  title: string;
  sub?: string;
  action?: React.ReactNode;
}
export const PageHeader: React.FC<PageHeaderProps> = ({ title, sub, action }) => (
  <motion.div className={styles.pageHeader} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
    <div>
      <h1 className={styles.pageTitle}>{title}</h1>
      {sub && <p className={styles.pageSub}>{sub}</p>}
    </div>
    {action}
  </motion.div>
);

// ─── Loading ──────────────────────────────────────────────────────────────────
export const Loading: React.FC = () => (
  <div className={styles.loadingWrap}>
    <motion.div className={styles.loadingRing}
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
    />
  </div>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: number;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  color?: string;
  trend?: number;
  delay?: number;
}
export const StatCard: React.FC<StatCardProps> = ({
  label, value, icon: Icon, color = '#4F7FFF', trend, delay = 0
}) => (
  <motion.div className={styles.statCard}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -3, transition: { duration: 0.15 } }}
  >
    <div className={styles.statIcon} style={{ background: `${color}18`, color }}>
      <Icon size={20} strokeWidth={1.8} />
    </div>
    <div className={styles.statInfo}>
      <div className={styles.statValue}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
    {trend !== undefined && (
      <div className={`${styles.statTrend} ${trend >= 0 ? styles.trendUp : styles.trendDown}`}>
        {trend >= 0 ? '+' : ''}{trend}%
      </div>
    )}
  </motion.div>
);

// ─── Icon Button ──────────────────────────────────────────────────────────────
interface IconBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  danger?: boolean;
  label?: string;
}
export const IconBtn: React.FC<IconBtnProps> = ({ danger, label, children, ...props }) => (
  <button
    className={`${styles.iconBtn} ${danger ? styles.iconBtnDanger : ''}`}
    title={label}
    {...props}
  >
    {children}
  </button>
);
