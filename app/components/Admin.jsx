'use client';

import React from 'react';
import { auth } from '../db/firebase';
import { useRouter } from 'next/navigation';

const AdminHeader = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      window.location.href = '/login';
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-center mb-8 text-center">
      
      {/* === TOMBOL LOGOUT (DESKTOP: POJOK KANAN ATAS) === */}
      <div className="absolute top-0 right-0 hidden md:block">
        <button
          onClick={handleLogout}
          className="bg-[#FF3C00] hover:bg-[#c43000] text-white px-6 py-2 rounded-full font-bold flex items-center gap-2 transition-all uppercase tracking-wider shadow-lg text-sm font-oswald cursor-pointer"
        >
          LOG OUT
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
        </button>
      </div>

      {/* === TOMBOL LOGOUT (MOBILE: SEBELAH KANAN) === */}
      {/* UBAH DI SINI: justify-center -> justify-end */}
      <div className="md:hidden w-full flex justify-end mb-4">
         <button 
            onClick={handleLogout} 
            className="bg-[#FF3C00] active:scale-95 text-white px-4 py-1.5 rounded-full font-bold font-oswald text-[10px] tracking-widest shadow-md flex items-center gap-1"
         >
            LOG OUT
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
         </button>
      </div>

      {/* Judul Utama */}
      <h1 className="font-oswald font-bold text-4xl md:text-6xl text-[#FF3C00] uppercase tracking-tight mb-2 leading-tight">
        Selamat Datang Admin
      </h1>
      
      {/* Sub Judul */}
      <h2 className="font-oswald font-bold text-xl md:text-4xl text-white uppercase tracking-wide leading-snug px-4">
        ini adalah dashboard panel anda
      </h2>
    </div>
  );
};

export default AdminHeader;