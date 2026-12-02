'use client';

import { cn } from '@/lib/utils';
import Image from 'next/image';

interface MotoFitLogoProps {
    className?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    priority?: boolean;
}

export default function MotoFitLogo({ className, size = 'md', priority = false }: MotoFitLogoProps) {
    const sizes = {
        sm: 'w-24 h-8',
        md: 'w-32 h-11',
        lg: 'w-40 h-14',
        xl: 'w-56 h-20',
    };

    return (
        <div className={cn('relative flex items-center justify-center', sizes[size], className)}>
            <div className="relative w-full h-full overflow-hidden">
                <Image
                    src="/logo-emblem.png"
                    alt="MotoFit 2 Hub"
                    fill
                    sizes="256px"
                    className="object-contain mix-blend-screen brightness-110 contrast-115"
                    priority={priority}
                />
            </div>
        </div>
    );
}
