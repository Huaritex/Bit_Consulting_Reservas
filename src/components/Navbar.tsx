"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { LogOut, LayoutDashboard, CalendarDays, Menu, X, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { user, userData, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="glass-panel sticky top-0 z-[100] px-4 sm:px-6 py-4 mx-4 mt-4 mb-8 rounded-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-lg sm:text-xl font-bold tracking-tight text-primary flex items-center gap-2 z-20">
            <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center font-bold shrink-0">
              B
            </div>
            <span className="hidden sm:inline-block">Bit Consulting Reservas</span>
            <span className="sm:hidden">Bit Reservas</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-4 ml-4">
            <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
              <LayoutDashboard size={16} /> Dashboard
            </Link>
            <Link href="/mis-reservas" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-2">
              <CalendarDays size={16} /> Mis Reservas
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 z-20">
          {userData?.role === "admin" && (
            <Link 
              href="/admin" 
              className="hidden md:flex items-center gap-2 text-sm font-bold text-amber-500 bg-amber-500/10 px-4 py-2 rounded-xl hover:bg-amber-500/20 transition-colors border border-amber-500/20"
            >
              <ShieldCheck size={16} />
              Admin Panel
            </Link>
          )}
          <span className="text-sm text-foreground/70 hidden sm:block">
            {user?.displayName || user?.email}
          </span>
          <button 
            onClick={logout}
            className="hidden md:flex p-2 text-foreground/70 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Cerrar sesión"
          >
            <LogOut size={20} />
          </button>
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-foreground/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 mt-2 p-4 glass-panel rounded-2xl border border-white/10 shadow-2xl flex flex-col gap-2 md:hidden"
          >
            <Link 
              href="/dashboard" 
              onClick={closeMenu}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-foreground/5 font-medium"
            >
              <LayoutDashboard size={18} className="text-primary" /> Dashboard
            </Link>
            <Link 
              href="/mis-reservas" 
              onClick={closeMenu}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-foreground/5 font-medium"
            >
              <CalendarDays size={18} className="text-primary" /> Mis Reservas
            </Link>
            
            {userData?.role === "admin" && (
              <Link 
                href="/admin" 
                onClick={closeMenu}
                className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20 mt-2"
              >
                <ShieldCheck size={18} /> Admin Panel
              </Link>
            )}

            <div className="h-px bg-border-light my-2"></div>
            
            <div className="px-3 py-2">
              <p className="text-xs text-foreground/50 uppercase font-bold mb-1">Sesión Activa</p>
              <p className="text-sm font-medium truncate">{user?.email}</p>
            </div>

            <button 
              onClick={() => { closeMenu(); logout(); }}
              className="flex items-center justify-center gap-2 p-3 mt-2 rounded-xl text-red-500 bg-red-500/10 hover:bg-red-500 hover:text-white font-bold transition-colors border border-red-500/20"
            >
              <LogOut size={18} /> Cerrar Sesión
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
