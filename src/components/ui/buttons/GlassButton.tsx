import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const glassButtonVariants = cva(
    'relative isolate inline-flex items-center justify-center cursor-pointer rounded-lg transition-[color,background-color,border-color,transform] duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] active:scale-[0.98]',
    {
        variants: {
            variant: {
                default: 'bg-[#141414] border border-white/15 hover:border-white/35 hover:bg-[#1d1d1d]',
                orange: 'bg-[#ff5e1a] border border-[#ff5e1a] hover:bg-[#e85112]',
                cyan: 'bg-[#00d1ff] border border-[#00d1ff] hover:bg-[#33dcff]',
                industrial: 'bg-[#121212] border border-[#333] hover:border-[#ff5e1a]/60 hover:bg-[#1a1a1a]',
                white: 'bg-white border border-white hover:bg-gray-100',
            },
            size: {
                sm: 'text-xs',
                default: 'text-sm',
                lg: 'text-base',
                xl: 'text-base',
                icon: 'h-10 w-10',
            },
            glow: {
                none: '',
                orange: 'border-[#ff5e1a]/50',
                cyan: 'border-[#00d1ff]/50',
                white: 'border-white/40',
            },
            hoverEffect: {
                scale: '',
                lift: 'hover:-translate-y-0.5',
                glow: '',
                none: '',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
            glow: 'none',
            hoverEffect: 'none',
        },
    }
);

const glassButtonTextVariants = cva(
    'relative flex items-center justify-center gap-2 select-none font-semibold tracking-wide',
    {
        variants: {
            variant: {
                default: 'text-white',
                orange: 'text-black',
                cyan: 'text-black',
                industrial: 'text-white',
                white: 'text-black',
            },
            size: {
                sm: 'px-4 py-2 text-xs',
                default: 'px-5 py-2.5 text-sm',
                lg: 'px-7 py-3.5 text-sm',
                xl: 'px-8 py-4 text-base',
                icon: 'h-10 w-10',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    }
);

export interface GlassButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof glassButtonVariants> {
    contentClassName?: string;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    loading?: boolean;
    fullWidth?: boolean;
}

const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
    (
        {
            className,
            children,
            variant = 'default',
            size = 'default',
            glow = 'none',
            hoverEffect = 'none',
            contentClassName,
            icon,
            iconPosition = 'right',
            loading = false,
            fullWidth = false,
            disabled,
            type = 'button',
            ...props
        },
        ref
    ) => {
        return (
            <button
                type={type}
                ref={ref}
                disabled={disabled || loading}
                className={cn(
                    glassButtonVariants({ variant, size, glow, hoverEffect }),
                    fullWidth && 'w-full',
                    (disabled || loading) && 'opacity-50 cursor-not-allowed',
                    className
                )}
                {...props}
            >
                <span className={cn(glassButtonTextVariants({ variant, size }), contentClassName)}>
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                            <span>Processing</span>
                        </span>
                    ) : (
                        <>
                            {icon && iconPosition === 'left' && icon}
                            {children}
                            {icon && iconPosition === 'right' && icon}
                        </>
                    )}
                </span>
            </button>
        );
    }
);

GlassButton.displayName = 'GlassButton';

export const IndustrialButton = React.forwardRef<HTMLButtonElement, Omit<GlassButtonProps, 'variant' | 'glow' | 'hoverEffect'>>(
    (props, ref) => <GlassButton ref={ref} variant="orange" hoverEffect="lift" {...props} />
);
IndustrialButton.displayName = 'IndustrialButton';

export const MechanicalButton = React.forwardRef<HTMLButtonElement, Omit<GlassButtonProps, 'variant' | 'glow'>>(
    (props, ref) => <GlassButton ref={ref} variant="orange" {...props} />
);
MechanicalButton.displayName = 'MechanicalButton';

export const DigitalButton = React.forwardRef<HTMLButtonElement, Omit<GlassButtonProps, 'variant' | 'glow'>>(
    (props, ref) => <GlassButton ref={ref} variant="cyan" {...props} />
);
DigitalButton.displayName = 'DigitalButton';

export { GlassButton, glassButtonVariants };
export default GlassButton;
