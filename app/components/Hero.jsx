import React from 'react';
import Image from 'next/image';
import gymBackground from '../../public/images/Hero.jpg'; 

const LasguardGymHero = () => {
  return (
    <div className="relative w-full h-[60vh] md:h-[70vh] lg:h-[100vh] overflow-hidden">
      
      {/* 1. Gambar Latar Belakang */}
      <Image
        src={gymBackground} 
        alt="Interior Lasguard Gym"
        layout="fill"
        objectFit="cover"
        priority
        className="brightness-75"
      />

      {/* 2. Overlay Gelap */}
      <div className="absolute inset-0 bg-black opacity-30"></div>

      {/* 3. Konten Teks */}
      <div className="absolute inset-0 flex flex-col justify-center items-center text-center text-lightGray p-4">
        
        {/* Sub-judul */}
        {/* PERBAIKAN DI SINI:
            1. whitespace-nowrap: Memaksa teks tidak turun ke bawah (tetap 1 baris).
            2. text-[2.8vw]: Ukuran font mengikuti lebar layar HP (agar muat 1 baris).
            3. sm:text-sm md:text-lg: Saat layar membesar, kembali ke ukuran font tetap.
        */}
        <p className="whitespace-nowrap text-[2.8vw] sm:text-sm md:text-lg font-oswald tracking-wide mb-2 w-full">
          Temukan GYM paling murah di Semarang , Raih tubuh ideal impianmu
        </p>

        {/* Judul Utama */}
        <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-anton uppercase tracking-tight mb-2 md:whitespace-nowrap">
          <span className="text-lightGray">WELCOME TO </span>
          <span className="text-orange">LASGUARD GYM</span>
        </h1>

        {/* Slogan */}
        <p className="text-lg md:text-2xl lg:text-3xl font-anton uppercase tracking-wider text-orange mt-1">
          KEEP BODY FIT & STRONG
        </p>
      </div>
    </div>
  );
};

export default LasguardGymHero;