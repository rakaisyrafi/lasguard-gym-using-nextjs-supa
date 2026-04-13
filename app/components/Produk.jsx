import React from 'react';
import Image from 'next/image';

// Ganti dengan path gambar aslimu
import kecil from '../../public/images/air.jpg'; 

const Product = () => {
  // Data Produk
  const products = [
    { id: 1, name: "Air Mineral", price: "RP 4.000", image: kecil },
    { id: 2, name: "Air Mineral Besar", price: "RP 7.000", image: kecil },
    // Coba buka komen di bawah ini untuk melihat efeknya saat ada 3 produk (tetap rapi)
    // { id: 3, name: "Isotonik Water", price: "RP 8.000", image: kecil },
  ];

  return (
    <section className="bg-darkGray text-lightGray py-12 px-4 md:px-12 lg:px-24">
      <div className="max-w-6xl mx-auto">
        
        {/* Judul Section */}
        <h2 className="font-anton text-4xl md:text-5xl font-bold text-center mb-8 md:mb-12 text-white tracking-wide">
          Product
        </h2>

        {/* LOGIKA LAYOUT: */}
        {/* Mobile (grid-cols-2): Pasti 2 kolom. */}
        {/* Desktop (lg:flex): Berubah jadi Flexbox agar bisa ditengah (justify-center). */}
        <div className="grid grid-cols-2 gap-3 md:gap-8 lg:flex lg:flex-wrap lg:justify-center">
          
          {products.map((item) => (
            <div 
              key={item.id} 
              // PENGATURAN LEBAR ITEM:
              // w-full: Untuk mobile (mengisi grid).
              // lg:w-[30%]: Untuk desktop. 30% x 3 = 90% (muat 3 gambar).
              // Jika hanya ada 2 data, Flexbox akan menaruhnya di tengah layar.
              className="bg-gray2f rounded-xl p-3 md:p-4 w-full lg:w-[30%] hover:scale-105 transition-transform duration-300 shadow-lg flex flex-col"
            >
              {/* Container Gambar */}
              <div className="bg-lightGray rounded-lg w-full h-[140px] md:h-[200px] relative flex items-center justify-center mb-3 md:mb-5 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.name}
                  layout="fill"
                  objectFit="contain"
                  className="p-2 md:p-4"
                />
              </div>

              {/* Detail Produk */}
              <div className="text-center mt-auto space-y-1">
                <h3 className="font-oswald-bold text-base md:text-xl font-medium text-lightGray tracking-wide line-clamp-2">
                  {item.name}
                </h3>
                <p className="font-oswald-bold text-lg md:text-2xl font-bold text-orange tracking-tight">
                  {item.price}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Product;