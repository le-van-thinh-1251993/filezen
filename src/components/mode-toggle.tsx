"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Switch } from "@/components/ui/switch"

export function ModeToggle() {
  const { setTheme, theme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Đợi Client load xong mới render để tránh lỗi
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-12 h-6 bg-slate-200 rounded-full" /> // Placeholder tránh nhảy layout
  }

  // Kiểm tra xem có đang ở dark mode không
  const isDark = theme === "dark"

  return (
    <div className="flex items-center gap-2">
      {/* Icon Mặt trời: Sáng lên khi ở Light Mode */}
      <Sun 
        className={`h-5 w-5 transition-colors ${!isDark ? 'text-orange-500 fill-orange-500' : 'text-slate-400'}`} 
      />
      
      <Switch
        checked={isDark}
        onCheckedChange={(checked) => {
          // Nếu gạt ON -> set Dark, gạt OFF -> set Light
          setTheme(checked ? "dark" : "light")
        }}
        className="data-[state=checked]:bg-slate-700 data-[state=unchecked]:bg-slate-300 border-2 border-transparent"
        aria-label="Toggle Dark Mode"
      />
      
      {/* Icon Mặt trăng: Sáng lên khi ở Dark Mode */}
      <Moon 
        className={`h-5 w-5 transition-colors ${isDark ? 'text-blue-400 fill-blue-400' : 'text-slate-400'}`} 
      />
    </div>
  )
}