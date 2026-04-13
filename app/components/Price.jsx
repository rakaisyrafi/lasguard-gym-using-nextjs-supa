import React from 'react';

const Price = () => {
  // Data harga sesuai gambar
  const plans = [
    {
      title: "Treadmill",
      price: "Rp 5.000",
      desc: "Only Treadmill / Day"
    },
    {
      title: "Gym",
      price: "Rp 10.000",
      desc: "Only Gym / Day" 
    },
    {
      title: "MEMBER",
      price: "Rp 200.000",
      desc: "Gym and Treadmill / Month"
    }
  ];

  return (
    <section className="bg-darkGray text-lightGray py-16 px-2 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto">
        
        {/* Judul Section */}
        <h2 className="font-anton text-3xl md:text-5xl font-bold text-center mb-8 md:mb-16 capitalize tracking-wide">
          Get In Reasonable Price
        </h2>

        {/* GRID SYSTEM DIUBAH */}
        {/* grid-cols-3 : Memaksa 3 kolom di semua ukuran layar (termasuk HP) */}
        {/* gap-2 : Jarak antar kartu dirapatkan di HP agar muat */}
        <div className="grid grid-cols-3 gap-2 md:gap-8">
          {plans.map((plan, index) => (
            <div 
              key={index} 
              // PADDING DIKECILKAN DI MOBILE
              // p-2 (mobile) vs p-10 (desktop)
              // min-h-[...]: Tinggi minimal diatur agar seragam
              className="bg-gray2f rounded-lg md:rounded-xl p-2 md:p-10 flex flex-col justify-center min-h-[150px] md:min-h-[250px] hover:scale-105 transition-transform duration-300"
            >
              {/* Nama Paket */}
              {/* Ukuran font drastis dikecilkan untuk mobile: text-sm */}
              <h3 className="font-oswald-bold text-sm md:text-3xl font-bold uppercase text-lightGray mb-1 md:mb-2 tracking-wide break-words">
                {plan.title}
              </h3>
              
              {/* Harga */}
              {/* Mobile: text-sm / Desktop: text-5xl */}
              <p className="font-oswald-bold text-sm md:text-5xl font-bold text-orange mb-2 md:mb-4 tracking-tight whitespace-nowrap">
                {plan.price}
              </p>
              
              {/* Deskripsi */}
              {/* Mobile: text-[10px] (sangat kecil agar muat) */}
              <p className="font-oswald-bold text-[10px] md:text-xl font-medium text-lightGray tracking-wide capitalize leading-tight">
                {plan.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Price;