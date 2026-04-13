'use client';

import { FileText, Users } from 'lucide-react';

export default function AdminNav() {
  
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      // Offset: Di HP kasih jarak lebih banyak karena ada navbar bawah
      const yOffset = window.innerWidth < 768 ? -20 : -100; 
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Spacer kosong agar konten paling bawah tidak tertutup navbar di HP */}
      <div className="md:hidden h-20"></div>

      <div className="fixed bottom-6 left-0 w-full z-40 flex justify-center px-4 md:static md:mb-10 md:sticky md:top-28">
        
        {/* Container Tombol: Efek Kaca (Glassmorphism) */}
        <div className="bg-[#222]/90 backdrop-blur-md border border-[#333] p-2 rounded-full shadow-2xl flex gap-2 w-full max-w-sm md:w-auto justify-center">
          
          <button 
            onClick={() => scrollToSection('transaksi-section')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-3 md:py-2 rounded-full bg-[#1C1C1C] hover:bg-[#FF3C00] text-white font-oswald font-bold tracking-wide transition-all active:scale-95 md:hover:scale-105 border border-[#333] hover:border-[#FF3C00] shadow-lg text-xs md:text-base"
          >
            <FileText className="w-4 h-4 md:w-5 md:h-5" />
            TRANSAKSI
          </button>

          <button 
            onClick={() => scrollToSection('member-section')}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-3 md:py-2 rounded-full bg-[#1C1C1C] hover:bg-blue-600 text-white font-oswald font-bold tracking-wide transition-all active:scale-95 md:hover:scale-105 border border-[#333] hover:border-blue-600 shadow-lg text-xs md:text-base"
          >
            <Users className="w-4 h-4 md:w-5 md:h-5" />
            MEMBER
          </button>

        </div>
      </div>
    </>
  );
}