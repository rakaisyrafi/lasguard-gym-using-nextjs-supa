import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer>
      <div className="bg-orange text-lightGray py-6 px-4 md:px-8 lg:px-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* KOLOM 1: BRAND (Lebar Penuh di Mobile, 5/12 di Desktop) */}
          <div className="lg:col-span-5 flex flex-col mb-2 lg:mb-0">
            <h2 className="font-oswald-bold text-4xl md:text-5xl font-bold uppercase text-darkGray leading-none mb-1 tracking-tight">
              LASGUARD GYM
            </h2>
            <p className="font-oswald-bold text-lg md:text-xl font-medium uppercase tracking-wide mb-3">
              KEEP BODY FIT & STRONG
            </p>
            <div className="font-oswald-medium text-sm uppercase tracking-wider space-y-0.5 font-normal">
              <p>MONDAY - SATURDAY</p>
              <p>08:00 - 22:00 WIB</p>
            </div>
          </div>

          {/* CONTAINER BARU UNTUK FOLLOW US & CONTACT (Agar bersebelahan di Mobile) */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-4 w-full">
            
            {/* KOLOM 2: FOLLOW US */}
            <div className="flex flex-col lg:pl-8 pt-1">
              <h3 className="font-oswald-bold text-xl md:text-2xl font-normal capitalize mb-3 tracking-tight">
                Follow Us
              </h3>
              
              <div className="space-y-1.5 font-oswald-medium text-base font-medium">
                {/* Instagram */}
                <Link href="https://www.instagram.com/lasguard.gym?igsh=MW5yM2N5bzFibGw0YQ==" className="flex items-center hover:opacity-80 transition-opacity group">
                  <div className="w-6 h-6 border-[1.5px] border-lightGray rounded-[6px] flex items-center justify-center relative flex-shrink-0 mr-2">
                     <div className="w-2.5 h-2.5 border-[1.5px] border-lightGray rounded-full"></div>
                     <div className="w-0.5 h-0.5 bg-lightGray rounded-full absolute top-0.5 right-0.5"></div>
                  </div>
                  <span className="text-sm md:text-base">lasguard.gym</span>
                </Link>

                {/* YouTube */}
                <Link href="https://youtube.com/@laskarguard?si=ahnrnSZL0WUhSt_u" className="flex items-center hover:opacity-80 transition-opacity">
                   <div className="w-6 h-6 bg-lightGray rounded-[6px] flex items-center justify-center flex-shrink-0 mr-2">
                      <svg className="w-2.5 h-2.5 text-orange fill-current ml-0.5" viewBox="0 0 24 24"><path d="M3 22v-20l18 10-18 10z"/></svg>
                   </div>
                   <span className="text-sm md:text-base">Laskarguard</span>
                </Link>

                {/* TikTok */}
                <Link href="https://www.tiktok.com/@laskar_guard?is_from_webapp=1&sender_device=pc" className="flex items-center hover:opacity-80 transition-opacity">
                   <svg className="w-6 h-6 fill-lightGray flex-shrink-0 mr-2" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                   </svg>
                   <span className="text-sm md:text-base">laskar_guard</span>
                </Link>
              </div>
            </div>

            {/* KOLOM 3: CONTACT */}
            <div className="flex flex-col lg:pl-4 pt-1">
               <h3 className="font-oswald-bold text-xl md:text-2xl font-normal capitalize mb-3 tracking-tight">
                Contact
              </h3>
              
               <Link href="https://wa.me/6281325116522" className="flex items-center hover:opacity-80 transition-opacity font-oswald-medium text-base font-medium">
                  <svg className="w-6 h-6 fill-lightGray flex-shrink-0 mr-2" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M18.403 5.633A8.919 8.919 0 0 0 12.053 3c-4.948 0-8.976 4.027-8.978 8.977 0 1.582.413 3.126 1.198 4.488L3 21.116l4.759-1.249a8.981 8.981 0 0 0 4.29 1.093h.004c4.947 0 8.975-4.027 8.977-8.977a8.926 8.926 0 0 0-2.627-6.35m-6.35 13.812h-.003a7.446 7.446 0 0 1-3.798-1.041l-.272-.162-2.824.741.753-2.753-.177-.282a7.448 7.448 0 0 1-1.141-3.971c.002-4.114 3.349-7.461 7.465-7.461a7.413 7.413 0 0 1 5.275 2.188 7.42 7.42 0 0 1 2.183 5.279c-.002 4.114-3.349 7.462-7.461 7.462m4.093-5.589c-.225-.113-1.327-.655-1.533-.73-.205-.075-.354-.112-.504.112-.149.224-.579.73-.71.881-.131.15-.262.169-.486.056-.224-.112-.945-.349-1.8-1.112-.667-.595-1.117-1.329-1.248-1.554-.131-.224-.014-.345.099-.458.101-.101.224-.263.336-.395.112-.132.149-.225.224-.375.075-.15.038-.281-.019-.394-.056-.113-.504-1.214-.69-1.663-.181-.435-.366-.376-.504-.383-.131-.006-.28-.008-.429-.008-.15 0-.393.056-.599.281-.206.225-.785.767-.785 1.871s.804 2.171.916 2.321c.112.15 1.582 2.415 3.832 3.387 1.336.577 1.859.613 2.536.517.76-.108 1.327-.542 1.514-1.066.187-.524.187-.973.131-1.067-.056-.094-.206-.15-.43-.263"/>
                  </svg>
                  {/* Nomor WA dibuat flexible agar tidak overflow */}
                  <span className="text-sm md:text-base break-all">081325116522</span>
               </Link>
            </div>
          
          </div>
          {/* END CONTAINER BARU */}

        </div>
      </div>

      <div className="bg-darkGray text-grayD9 text-center py-3 text-[10px] font-oswald border-t border-gray-800 tracking-wide">
        <p>&copy; 2025 Lasguard Gym. Privacy Policy | Terms of Service</p>
      </div>
    </footer>
  );
};

export default Footer;