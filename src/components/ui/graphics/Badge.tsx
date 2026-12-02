import { cn } from '@/lib/utils';

interface BadgeProps {
    variant?: 'default' | 'orange' | 'cyan' | 'success' | 'warning' | 'error' | 'white';
    size?: 'sm' | 'md' | 'lg';
    glow?: boolean;
    children: React.ReactNode;
    className?: string;
}

export function Badge({
    variant = 'default',
    size = 'md',
    glow = false,
    children,
    className,
}: BadgeProps) {
    const baseStyles = 'inline-flex items-center font-medium rounded-lg border';

    const variants = {
        default: cn('bg-[#141414] border-[#2a2a2a] text-gray-200'),
        orange: cn(
            'bg-[#ff5e1a]/10 border-[#ff5e1a]/25 text-[#ff8a3d]',
            glow && 'border-[#ff5e1a]/45'
        ),
        cyan: cn(
            'bg-[#00d1ff]/10 border-[#00d1ff]/25 text-[#33dcff]',
            glow && 'border-[#00d1ff]/45'
        ),
        success: cn(
            'bg-[#22c55e]/10 border-[#22c55e]/25 text-[#4ade80]',
            glow && 'border-[#22c55e]/45'
        ),
        warning: cn(
            'bg-[#ffcc00]/10 border-[#ffcc00]/25 text-[#ffd633]',
            glow && 'border-[#ffcc00]/45'
        ),
        error: cn(
            'bg-[#ff3366]/10 border-[#ff3366]/25 text-[#ff6688]',
            glow && 'border-[#ff3366]/45'
        ),
        white: cn(
            'bg-white/10 border-white/20 text-white',
            glow && 'border-white/35'
        ),
    };

    const sizes = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-3 py-1 text-xs',
        lg: 'px-4 py-1.5 text-sm',
    };

    return (
        <span className={cn(baseStyles, variants[variant], sizes[size], className)}>
            {children}
        </span>
    );
}
