import { cn } from '../../lib/utils';
import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

// Using Omit to avoid conflict if any, though usually not needed.
// But the error was about ReactNode | MotionValue not assignable to ReactNode.
// This means one of the props I am spead ...props has a type that includes MotionValue but div expects ReactNode or something.
// I will just use a simpler interface.

interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
    children?: ReactNode;
    title?: string;
    action?: ReactNode;
}

export function Card({
    children,
    className,
    title,
    action,
    ...props
}: CardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={cn(
                "bg-secondary/40 backdrop-blur-md border border-white/5 rounded-xl p-6 shadow-2xl relative overflow-hidden group",
                "before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/5 before:to-transparent before:opacity-0 before:transition-opacity hover:before:opacity-100",
                className
            )}
            {...props}
        >
            {(title || action) && (
                <div className="flex items-center justify-between mb-6">
                    {title && (
                        <h3 className="text-lg font-semibold text-white tracking-wide flex items-center gap-2">
                            <span className="w-1 h-6 bg-accent rounded-full mr-2 shadow-[0_0_8px_var(--accent)]" />
                            {title}
                        </h3>
                    )}
                    {action && <div className="text-sm">{action}</div>}
                </div>
            )}
            {children}
        </motion.div>
    );
}
