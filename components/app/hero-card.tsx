import { cn } from "@/lib/utils"
import Image from "next/image"

interface HeroCardProps {
  image?: string
  imageAlt?: string
  title: string
  subtitle?: string
  meta?: string[]
  className?: string
  children?: React.ReactNode
  gradient?: "primary" | "hero" | "success" | "energy"
}

export function HeroCard({
  image,
  imageAlt,
  title,
  subtitle,
  meta,
  className,
  children,
  gradient = "hero",
}: HeroCardProps) {
  const gradientClasses = {
    primary: "bg-gradient-primary",
    hero: "bg-gradient-hero",
    success: "bg-gradient-success",
    energy: "bg-gradient-energy",
  }

  return (
    <div
      className={cn(
        "relative rounded-3xl overflow-hidden min-h-[200px]",
        gradientClasses[gradient],
        className
      )}
    >
      {/* Background Image */}
      {image && (
        <>
          <div className="absolute inset-0">
            <Image
              src={image}
              alt={imageAlt || title}
              fill
              className="object-cover opacity-70"
              priority
            />
          </div>
          {/* Dark overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-[1]" />
        </>
      )}

      {/* Content */}
      <div className="relative z-[2] flex flex-col justify-end h-full p-6 text-white">
        <h3 className="text-h3 font-bold mb-2">{title}</h3>
        {subtitle && (
          <p className="text-body-sm opacity-90 mb-3">{subtitle}</p>
        )}
        {meta && meta.length > 0 && (
          <div className="flex gap-4 text-body-sm opacity-90">
            {meta.map((item, index) => (
              <span key={index}>{item}</span>
            ))}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}


