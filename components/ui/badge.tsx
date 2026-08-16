import * as React from "react"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline'
}

export function Badge({ className = "", variant = 'default', ...props }: BadgeProps) {
  const baseStyles = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2"
  
  const variants = {
    default: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200",
    success: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200",
    warning: "bg-amber-100 text-amber-800 hover:bg-amber-200",
    destructive: "bg-red-100 text-red-800 hover:bg-red-200",
    outline: "text-slate-800 border border-slate-300 hover:bg-slate-100"
  }

  const combinedClasses = `${baseStyles} ${variants[variant]} ${className}`

  return (
    <div className={combinedClasses} {...props} />
  )
}
