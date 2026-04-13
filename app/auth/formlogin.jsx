'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  signInWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from 'firebase/auth';
import { auth, db } from '../db/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // --- HELPER: CEK ROLE & REDIRECT ---
  const checkUserRoleAndRedirect = async (user) => {
    try {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      // Jika user baru (Google), simpan ke Firestore
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          role: "user",
          membershipStatus: "non-member",
          membershipExpiry: null,
          createdAt: new Date()
        });
      }

      // Ambil role terbaru
      const role = userSnap.exists() ? (userSnap.data().role?.trim().toLowerCase() || "user") : "user";

      if (role === "admin") {
        document.cookie = "role=admin; path=/";
        router.push("/admin");
      } else {
        document.cookie = "role=user; path=/";
        router.push("/dashboard");
      }
    } catch (err) {
      console.error("Error checking role:", err);
      setError("Terjadi kesalahan sistem.");
      setLoading(false);
    }
  };

  // --- 1. LOGIN EMAIL ---
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await checkUserRoleAndRedirect(userCredential.user);
    } catch (err) {
      setError("Email atau password salah.");
      setLoading(false);
    }
  };

  // --- 2. LOGIN GOOGLE ---
  const handleGoogleLogin = async () => {
    // PENTING: Jangan setLoading(true) di sini agar popup tidak terblokir browser
    setError(null);
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);
      setLoading(true); // Baru loading setelah popup berhasil
      await checkUserRoleAndRedirect(result.user);
    } catch (err) {
      console.error("Google Login Error:", err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError("Login dibatalkan.");
      } else {
        setError("Gagal login Google.");
      }
      setLoading(false);
    }
  };

  return (
    // Style Asli: bg-darkGray
    <div className="min-h-screen bg-darkGray flex flex-col justify-center pt-32 pb-12 sm:px-6 lg:px-8">
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-extrabold text-orange font-oswald-bold">
          LASGUARD GYM
        </h2>
        <p className="mt-2 text-sm font-oswald text-lightGray">
          Masuk ke akun Anda 
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-gray2f py-8 px-6 shadow-lg rounded-lg sm:px-10">
           
           {error && (
             <div className="mb-4 p-3 bg-red-900/50 border border-red-500 text-lightGray text-sm rounded text-center font-oswald">
               {error}
             </div>
           )}

           <form onSubmit={handleEmailLogin} className="mb-0 space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-oswald-bold text-lightGray">Email</label>
              <div className="mt-1">
                <input 
                  id="email" 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                  className="w-full bg-gray55 font-oswald text-lightGray px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange" 
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-oswald-bold text-lightGray">Password</label>
              <div className="mt-1">
                <input 
                  id="password" 
                  type="password" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  required 
                  className="w-full bg-gray55 font-oswald text-lightGray px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange" 
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center">
                <input 
                  id="remember-me" 
                  type="checkbox" 
                  className="h-4 w-4 text-orange focus:ring-orange border-gray-600 rounded bg-gray55" 
                />
                <label htmlFor="remember-me" className="ml-2 block text-lightGray font-oswald">Ingat saya</label>
              </div>
              <Link href="/forgot-password" className="font-oswald text-orange hover:text-orange-400">
                Lupa password?
              </Link>
            </div>

            <div>
              <button 
                type="submit" 
                disabled={loading} 
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-oswald text-lightGray bg-orange hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
              >
                {loading ? 'Memuat...' : 'Masuk'}
              </button>
            </div>
          </form>

          {/* DIVIDER */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray55 text-lightGray font-oswald">
                  Atau masuk dengan
                </span>
              </div>
            </div>

            {/* TOMBOL GOOGLE (Style disesuaikan) */}
            <div className="mt-6">
              <button 
                onClick={handleGoogleLogin}
                type="button" 
                disabled={loading}
                className="w-full inline-flex justify-center items-center py-2 px-4 border border-gray-600 rounded-md shadow-sm bg-white hover:bg-gray-100 text-gray-900 font-oswald-bold transition-all disabled:opacity-70"
              >
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google
              </button>
            </div>
          </div>

          {/* Link Daftar */}
          <div className="mt-6 text-center">
             <p className="text-sm text-gray-400 font-oswald">
                Belum punya akun?{' '}
                <Link href="/register" className="text-orange hover:underline">
                   Daftar Member Baru
                </Link>
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}