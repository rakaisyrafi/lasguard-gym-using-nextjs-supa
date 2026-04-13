import React from 'react';
import Image from 'next/image';
// Pastikan path gambar benar
import aboutImage from '../../public/images/hero2.png'; 

const Exp = () => {
  const features = [
    "MODERN FACILITIES",
    "CONVENIENT PLACE",
    "EXPERT TRAINERS",
    "SUPPORTIVE COMMUNITY",
  ];

  return (
    <section className="bg-darkGray text-lightGray py-12 px-4 md:px-8 lg:px-16">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center lg:items-start justify-between gap-8 lg:gap-12">

        {/* ========================================= */}
        {/* BAGIAN KIRI: GAMBAR & TEKS "3+ YEARS..."  */}
        {/* ========================================= */}
        {/* Tambah 'mx-auto' agar container gambar ketengah di Mobile */}
        <div className="w-full max-w-[300px] flex flex-col flex-shrink-0 mx-auto">
          
          <div className="relative w-full h-[280px] md:h-[340px] rounded-lg overflow-hidden">
            <Image
              src={aboutImage}
              alt="Gym Interior"
              layout="fill"
              objectFit="cover"
              className="grayscale brightness-90" 
            />
          </div>

          {/* TEKS 3+ YEARS (CENTER DI MOBILE) */}
          {/* Tambah 'justify-center' agar teks dan angka ketengah */}
          <div className="flex items-center justify-center gap-3 mt-4"> 
            <span className="font-oswald-bold text-6xl md:text-7xl font-bold leading-none text-orange">
              3+
            </span>
            <div className="flex flex-col font-oswald font-bold uppercase leading-tight tracking-wide">
              <span className="text-lg md:text-xl text-lightGray">YEARS OF FITNESS</span>
              <span className="text-lg md:text-xl text-lightGray">EXPERIENCE</span>
            </div>
          </div>
        </div>

        {/* ========================================= */}
        {/* BAGIAN KANAN: KONTEN TEKS                 */}
        {/* ========================================= */}
        <div className="w-full lg:flex-1 pt-2 lg:pt-4">
          
          {/* Sub Judul (Center di mobile, Left di desktop) */}
          <p className="font-anton text-orange tracking-[0.2em] uppercase mb-3 text-xs md:text-sm text-center lg:text-left">
            LASGUARD GYM
          </p>

          <h2 className="font-oswald-bold text-4xl md:text-5xl lg:text-6xl font-bold uppercase leading-[1.1] mb-8 text-lightGray text-center lg:text-left">
            DEDICATED TO <br />
            IGNITING YOUR <br />
            <span className="text-orange">FITNESS HEALTH</span>
          </h2>

          {/* GRID FITUR (2 KOLOM DI SEMUA LAYAR) */}
          {/* grid-cols-2: Agar di HP langsung jadi 2 kolom samping-sampingan */}
          <div className="grid grid-cols-2 gap-2 w-full">
            {features.map((feature, index) => (
              <div 
                key={index} 
                // Style Mobile Friendly:
                // py-2 px-3: Padding lebih kecil biar muat
                // w-full: Agar mengisi kotak grid
                // items-center justify-center: Agar teks di tengah tombol
                className="group flex items-center justify-center lg:justify-start bg-gray55 hover:bg-[#2A2A2A] transition-colors rounded-full py-2 px-3 md:py-3 md:px-5 w-full"
              >
                {/* Icon (Dikecilkan sedikit di mobile w-4 h-4) */}
                <svg 
                  className="w-4 h-4 md:w-6 md:h-6 text-orange flex-shrink-0 mr-2" 
                  fill="currentColor" 
                  viewBox="0 0 20 20" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path 
                    fillRule="evenodd" 
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                    clipRule="evenodd"
                  ></path>
                </svg>

                {/* Teks (Dikecilkan jadi text-[10px] di mobile agar muat 2 kolom) */}
                <span className="font-oswald-bold text-lightGray font-medium tracking-wide uppercase text-[10px] md:text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                  {feature}
                </span>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
};

export default Exp;