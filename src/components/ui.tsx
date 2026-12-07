import {
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronDown, Info } from 'lucide-react';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--cp-primary-btn-bg)] text-[var(--cp-primary-btn-text)] border border-transparent hover:bg-[var(--cp-primary-btn-hover-bg)] hover:text-[var(--cp-primary-btn-hover-text)]',
  accent:
    'bg-[var(--cp-accent)] text-[var(--cp-accent-ink)] border border-transparent hover:bg-[var(--cp-accent-hover)]',
  secondary:
    'bg-[var(--cp-bg-subtle)] text-[var(--cp-text-primary)] border border-[var(--cp-border-hairline)] hover:border-[var(--cp-border-strong)]',
  outline:
    'bg-[var(--cp-bg-surface)] text-[var(--cp-text-primary)] border border-[var(--cp-border-strong)] hover:bg-[var(--cp-bg-subtle)]',
  ghost:
    'bg-transparent text-[var(--cp-text-secondary)] border border-transparent hover:text-[var(--cp-text-primary)] hover:bg-[var(--cp-bg-subtle)]/70',
  danger:
    'bg-[var(--cp-status-caution-bg)] text-[var(--cp-status-caution)] border border-[var(--cp-status-caution)]/35 hover:border-[var(--cp-status-caution)]',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[34px]',
  md: 'px-4 py-2.5 text-xs sm:text-sm min-h-[40px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  pill = false,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${
        pill ? 'rounded-full' : 'rounded-md'
      } ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export interface SurfaceCardProps {
  children: ReactNode;
  padding?: 'none' | 'compact' | 'default' | 'spacious';
  className?: string;
}

const CARD_PADDING = {
  none: '',
  compact: 'p-4 sm:p-5',
  default: 'p-5 sm:p-6',
  spacious: 'p-6 sm:p-8',
};

export function SurfaceCard({ children, padding = 'default', className = '' }: SurfaceCardProps) {
  return (
    <div
      className={`border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg ${CARD_PADDING[padding]} ${className}`}
    >
      {children}
    </div>
  );
}

export interface PageHeaderProps {
  kicker: string;
  title: string;
  description: string;
  actions?: ReactNode;
}

export function PageHeader({ kicker, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 border-b border-[var(--cp-border-hairline)] pb-6">
      <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
        <p className="text-xs font-medium text-[var(--cp-accent)]">{kicker}</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--cp-text-primary)]">
          {title}
        </h1>
        <p className="text-sm text-[var(--cp-text-secondary)] leading-relaxed">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
    </div>
  );
}

export interface FieldLabelProps {
  htmlFor?: string;
  children: ReactNode;
  tooltip?: string;
  className?: string;
}

export function FieldLabel({ htmlFor, children, tooltip, className = '' }: FieldLabelProps) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-[var(--cp-text-secondary)]"
      >
        {children}
      </label>
      {tooltip && <InfoTooltip text={tooltip} />}
    </div>
  );
}

const CONTROL_BASE =
  'w-full text-sm bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded-md text-[var(--cp-text-primary)] placeholder:text-[var(--cp-text-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cp-accent)]/40 focus:border-[var(--cp-accent)] disabled:opacity-50';

export function TextInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`px-3 py-2 min-h-[38px] ${CONTROL_BASE} ${className}`} {...props} />;
}

export function TextArea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`p-3 ${CONTROL_BASE} ${className}`} {...props} />;
}

export function SelectField({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative w-full">
      <select
        className={`appearance-none pr-8 pl-3 py-2 min-h-[38px] cursor-pointer ${CONTROL_BASE} ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none h-4 w-4 text-[var(--cp-text-muted)] absolute right-2.5 top-1/2 -translate-y-1/2"
      />
    </div>
  );
}

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
  layoutId,
  className = '',
}: {
  tabs: ReadonlyArray<TabOption<T>>;
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  layoutId?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 p-1 bg-[var(--cp-bg-subtle)] rounded-md max-w-full ${className}`}
    >
      {tabs.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              active
                ? 'text-[var(--cp-text-primary)] font-semibold'
                : 'text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
            }`}
          >
            {active &&
              (layoutId ? (
                <motion.span
                  layoutId={layoutId}
                  transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute inset-0 rounded bg-[var(--cp-bg-surface)] border border-[var(--cp-border-hairline)] shadow-xs"
                />
              ) : (
                <span className="absolute inset-0 rounded bg-[var(--cp-bg-surface)] border border-[var(--cp-border-hairline)] shadow-xs" />
              ))}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export type FeedbackTone = 'error' | 'warning' | 'success' | 'info';

const FEEDBACK_STYLES: Record<FeedbackTone, string> = {
  error:
    'border-[var(--cp-status-caution)]/30 bg-[var(--cp-status-caution-bg)] text-[var(--cp-status-caution)]',
  warning:
    'border-[var(--cp-status-estimate)]/30 bg-[var(--cp-status-estimate-bg)] text-[var(--cp-status-estimate)]',
  success:
    'border-[var(--cp-status-verified)]/25 bg-[var(--cp-status-verified-bg)] text-[var(--cp-status-verified)]',
  info: 'border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] text-[var(--cp-text-secondary)]',
};

export function FeedbackBanner({
  tone,
  title,
  children,
  className = '',
}: {
  tone: FeedbackTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const Icon =
    tone === 'error'
      ? AlertCircle
      : tone === 'warning'
        ? AlertTriangle
        : tone === 'success'
          ? CheckCircle2
          : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border p-4 flex items-start gap-3 text-xs sm:text-sm ${FEEDBACK_STYLES[tone]} ${className}`}
    >
      <Icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-1 min-w-0 flex-1">
        {title && <div className="font-semibold">{title}</div>}
        <div className="text-xs leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className = '',
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg p-8 sm:p-10 space-y-3 ${className}`}
    >
      {icon && <div className="text-[var(--cp-accent)]">{icon}</div>}
      <h3 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">{title}</h3>
      <p className="text-xs sm:text-sm text-[var(--cp-text-secondary)] leading-relaxed max-w-lg">
        {description}
      </p>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({
  variant = 'brief',
  ariaLabel = 'Loading content',
}: {
  variant?: 'brief' | 'cards';
  ariaLabel?: string;
}) {
  if (variant === 'cards') {
    return (
      <div aria-busy="true" aria-label={ariaLabel} className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[0, 1].map((item) => (
          <div
            key={item}
            className="border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg p-6 space-y-4"
          >
            <div className="flex justify-between gap-4">
              <div className="h-3.5 w-32 rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
              <div className="h-3.5 w-16 rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
            </div>
            <div className="h-5 w-48 rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
            <div className="space-y-2">
              <div className="h-3.5 w-full rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
              <div className="h-3.5 w-4/5 rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label={ariaLabel}
      className="border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg p-6 sm:p-8 space-y-5"
    >
      <div className="h-4 w-40 rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
      <div className="space-y-2.5">
        <div className="h-3.5 w-full rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
        <div className="h-3.5 w-5/6 rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
      </div>
      <div className="space-y-2.5 pt-2">
        <div className="h-12 w-full rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
        <div className="h-12 w-full rounded bg-[var(--cp-bg-subtle)] animate-pulse" />
      </div>
    </div>
  );
}

export function InfoTooltip({ text, label = 'Methodology note' }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const tooltipId = useId();

  const handleOpen = () => {
    if (triggerRef.current && typeof window !== 'undefined') {
      const rect = triggerRef.current.getBoundingClientRect();
      if (rect.left < 130) {
        setAlign('left');
      } else if (window.innerWidth - rect.right < 130) {
        setAlign('right');
      } else {
        setAlign('center');
      }
    }
    setOpen(true);
  };

  const positionClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={handleOpen}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => (open ? setOpen(false) : handleOpen())}
        onFocus={handleOpen}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
        className="inline-flex items-center justify-center p-0.5 rounded-full text-[var(--cp-text-muted)] hover:text-[var(--cp-accent)] cursor-pointer"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`absolute ${positionClass} bottom-full mb-2 z-50 w-56 max-w-[calc(100vw-2rem)] rounded-md border border-[var(--cp-border-strong)] bg-[var(--cp-bg-surface)] px-3 py-2 text-[11px] font-normal leading-relaxed text-[var(--cp-text-secondary)] shadow-md pointer-events-none`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
