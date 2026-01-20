import { cn } from '@/utils/cn'
import { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  glassmorphism?: boolean
  hover?: boolean
}

export default function CardSeobot({ children, className, glassmorphism = true, hover = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        glassmorphism 
          ? 'bg-gray-900/80 backdrop-blur-md border border-gray-800/50' 
          : 'bg-gray-900 border border-gray-800',
        hover && 'hover:border-primary-green/50 hover:shadow-[0_0_20px_rgba(0,255,0,0.15)]',
        'rounded-lg p-6 transition-all duration-300',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
