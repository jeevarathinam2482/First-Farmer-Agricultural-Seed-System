import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { AmbientBackdrop } from '../ui/AmbientBackdrop';

export const AppLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
  <div className="relative flex min-h-screen flex-col">
  <AmbientBackdrop />

  <Navbar
  onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
  isMobileMenuOpen={isMobileMenuOpen}
  />

  <div className="relative mx-auto flex w-full max-w-[1560px] flex-1">
  <Sidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
  <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-9 lg:py-8">
  <div className="animate-fade-slide-up">
  <Outlet />
  </div>
  </main>
  </div>

  <Footer />
  </div>
  );
};
