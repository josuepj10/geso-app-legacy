"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, ChevronUp } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect, useRef } from "react"
import NavbarButton from "@/components/menu/navbarbutton"
import type { MenuItem } from "@/components/menu/menuItems"

export function Navbar({ items }: { items: MenuItem[] }) {
  const pathname = usePathname()
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  // Detectar clic fuera del dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Escape cierra el submenú y devuelve el foco a su botón
  useEffect(() => {
    if (!openDropdown) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setOpenDropdown(null)
      dropdownRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [openDropdown])

  return (
    <header className="w-full max-w-[1362px]">
      <div className="mx-auto flex justify-between items-center py-2 px-4 lg:px-0">
        {/* Logo */}
        <Link href="/" className="py-2 pl-4 md:pl-0">
          <Image
            src="/images/logo.png"
            alt="Fundación GESO, ir al inicio"
            width={40}
            height={40}
            priority
          />
        </Link>

        {/* Menú Desktop */}
        <nav aria-label="Menú principal" className="hidden md:flex md:gap-8">
          {items.map((item) => {
            const isChildActive = item.children?.some(
              (child) => pathname === child.href
            )
           // const isActive = pathname === item.href || isChildActive
            const isOpen = openDropdown === item.href
            const submenuId = `submenu${item.href.replace(/\//g, "-")}`

            // retorna el bloque dropdown
            if (item.children) {
              return (
                <div
                  key={item.href}
                  className="relative group"
                  ref={dropdownRef}
                  // Cierra el submenú cuando el foco sale de él (por ejemplo, con Tab)
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      setOpenDropdown(null)
                    }
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={submenuId}
                    onClick={() => setOpenDropdown(isOpen ? null : item.href)}
                    className={`xl:px-5 px-2 py-1.5 xl:gap-3 flex items-center rounded-3xl font-medium transition-colors cursor-pointer box-border
                      ${
                        isChildActive
                          ? "bg-geso-purple text-white outline-none"
                          : isOpen
                          ? " text-geso-ink outline-1 outline-geso-purple"
                          : "text-geso-ink hover:text-geso-purple"
                      }`}
                  >
                    {item.label}
                    {isOpen ? (
                      <ChevronUp
                        aria-hidden="true"
                        className={`w-5 h-5 ${
                          isChildActive ? "text-white" : "text-geso-ink"
                        }`}
                      />
                    ) : (
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-5 h-5 ${
                          isChildActive
                            ? "text-white"
                            : "text-geso-ink group-hover:text-geso-purple"
                        }`}
                      />
                    )}
                  </button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        id={submenuId}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.25 }}
                        className="absolute top-full left-0 bg-geso-yellow shadow-md rounded-2xl py-5 mt-2 gap-2 min-w-[210px] 
                                  z-20 flex flex-col items-center"
                      >
                        {item.children.map((child) => {
                          const isChildActive = pathname === child.href
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              aria-current={isChildActive ? "page" : undefined}
                              className={`block w-[170px] py-2 text-lg pl-6 rounded-3xl transition-colors ${
                                isChildActive
                                  ? "bg-geso-purple text-white font-semibold"
                                  : "text-geso-purple hover:bg-white"
                              }`}
                              onClick={() => setOpenDropdown(null)}
                            >
                              {child.label}
                            </Link>
                          )
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            }

             // else, retorna un botón normal
            return (
              <NavbarButton
                key={item.href}
                href={item.href}
                special={item.label === "Apóyanos"}
              >
                {item.label}
              </NavbarButton>
            )
          })}
        </nav>
      </div>
    </header>
  )
}