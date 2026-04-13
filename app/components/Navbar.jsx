'use client'

import Link from 'next/link';
import Image from 'next/image';
import Logo from '../../public/images/gym.jpg'; // Import gambar asli kamu
import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../db/firebase'; // Tambahkan db jika ingin cek role (opsional)
import { doc, getDoc } from 'firebase/firestore'; // Opsional: untuk cek role

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false); // Tambahkan state admin

  // 1. Cek Status Login (Firebase Auth) & Role
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      // Cek Role jika user login (agar tombol Profile mengarah ke tempat yang benar)
      if (currentUser) {
        try {
          const userRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const role = userSnap.data().role;
            setIsAdmin(role && role.trim().toLowerCase() === 'admin');
          }
        } catch (error) {
          console.error("Error fetching role:", error);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Effect untuk detect scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Variabel untuk Link Profile (Admin ke /admin, User ke /dashboard)
  const profileLink = isAdmin ? '/admin' : '/dashboard';

  // Class Button yang Konsisten (Dipindahkan dari tag button ke sini)
  const buttonClass = "bg-orange hover:bg-orange-700 text-lightGray rounded-md font-oswald-bold transition-all duration-300 inline-block text-center";
  const desktopButtonPadding = isScrolled ? 'px-4 py-2 text-sm' : 'px-6 py-2';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-dark12/95 backdrop-blur-md shadow-lg py-3' 
        : 'bg-dark12 py-4'
    }`}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        
        {/* Logo di Kiri */}
        <Link href="/" className="flex items-center gap-4">
          <Image 
            src={Logo} 
            alt="Gym Logo" 
            width={isScrolled ? 40 : 50} 
            height={isScrolled ? 40 : 50} 
            className="rounded-full transition-all duration-300"
          />
          <span className={`text-orange font-oswald-bold transition-all duration-300 ${
            isScrolled ? 'text-lg' : 'text-xl md:text-2xl'
          }`}>
            LASGUARD GYM
          </span>
        </Link>
        
        {/* Navigation Links di Tengah */}
        <div className="hidden md:flex flex-1 justify-center space-x-8">
          {['HOME', 'PRICING', 'FACILITY', 'ABOUT US'].map((item) => (
            <Link 
              key={item}
              href={item === 'HOME' ? '/' : `/${item.toLowerCase().replace(' ', '')}`} 
              className="text-lightGray hover:text-orange font-oswald-bold transition-colors"
            >
              {item}
            </Link>
          ))}
        </div>

        {/* Tombol Login/Profile di Kanan (DINAMIS & FIX HYDRATION ERROR) */}
        <div className="hidden md:block">
          {user ? (
            <Link 
              href={profileLink} 
              className={`${buttonClass} ${desktopButtonPadding}`}
            >
              PROFILE
            </Link>
          ) : (
            <Link 
              href="/login" 
              className={`${buttonClass} ${desktopButtonPadding}`}
            >
              LOGIN
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2 text-lightGray"
          onClick={toggleMobileMenu}
        >
          <svg 
            className="w-6 h-6" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-dark12/95 backdrop-blur-md py-4 px-6 border-t border-gray-800">
          <div className="flex flex-col space-y-4">
            
            {['HOME', 'PRICING', 'FACILITY', 'ABOUT US'].map((item) => (
              <Link 
                key={item}
                href={item === 'HOME' ? '/' : `/${item.toLowerCase().replace(' ', '')}`} 
                className="text-lightGray hover:text-orange font-oswald-bold transition-colors py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item}
              </Link>
            ))}

            <div className="pt-4 border-t border-gray-700">
              {user ? (
                <Link 
                  href={profileLink} 
                  className={`${buttonClass} w-full py-3`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  PROFILE
                </Link>
              ) : (
                <Link 
                  href="/login" 
                  className={`${buttonClass} w-full py-3`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  LOGIN
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}