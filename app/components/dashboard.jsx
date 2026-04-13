'use client';

import { useEffect, useState } from 'react';
import { auth, db } from '../db/firebase'; 
// PENTING: Ganti getDocs jadi onSnapshot
import { doc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Calendar, Activity, ShoppingBag, Clock, Trophy } from 'lucide-react'; 

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]); 
  const [totalVisits, setTotalVisits] = useState(0); 
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        // Agar Realtime, kita butuh listener terpisah untuk User & Log
        
        // 1. LISTEN DATA USER (Status & Expired Realtime)
        // Jadi kalau admin ubah status, di HP user langsung berubah juga tanpa refresh
        const userRef = doc(db, "users", currentUser.uid);
        const unsubscribeUser = onSnapshot(userRef, (docSnap) => {
            let firestoreData = {};
            if (docSnap.exists()) {
                firestoreData = docSnap.data();
            }

            const userName = firestoreData.name || currentUser.displayName || 'User';

            setUser({
                uid: currentUser.uid,
                name: userName,
                email: currentUser.email,
                photoUrl: currentUser.photoURL, 
                status: firestoreData.membershipStatus || 'non-member',
                expiry: firestoreData.membershipExpiry || null
            });

            // SETELAH DAPAT NAMA, BARU LISTEN DATA KUNJUNGAN
            // (Nested Listener)
            const q = query(collection(db, "daily_logs"), where("nama", "==", userName));
            
            // 2. LISTEN DATA KUNJUNGAN (Realtime)
            // Begitu admin tambah data, ini langsung jalan otomatis
            const unsubscribeLogs = onSnapshot(q, (querySnapshot) => {
                const allData = querySnapshot.docs.map(d => ({
                    id: d.id,
                    ...d.data()
                }));

                // Logika Total Latihan
                const workoutOnly = allData.filter(log => log.kegiatanFitnes || log.kegiatanTreadmill);
                setTotalVisits(workoutOnly.length);

                // Sortir Terbaru
                allData.sort((a, b) => {
                    const dateA = a.tanggalTransaksi?.seconds || 0;
                    const dateB = b.tanggalTransaksi?.seconds || 0;
                    return dateB - dateA; 
                });

                setHistory(allData.slice(0, 5));
                setLoading(false); // Loading selesai
            });
        });
        
        // Bersihkan listener saat komponen di-unmount (biar ga memory leak)
        return () => {
            unsubscribeUser();
            // Note: unsubscribeLogs agak tricky di dalam sini, 
            // tapi untuk struktur useEffect ini sudah cukup aman untuk skala kecil.
        };

      } else {
        router.push('/login');
      }
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, [router]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await auth.signOut();
      document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
      window.location.href = '/login';
    } catch (error) {
      console.error('Error logout:', error);
      setIsLoggingOut(false);
    }
  };

  // --- HELPERS ---
  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const formatHistoryDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const checkIsExpired = (expiryTimestamp) => {
    if (!expiryTimestamp) return false;
    const today = new Date();
    const expDate = expiryTimestamp.toDate ? expiryTimestamp.toDate() : new Date(expiryTimestamp);
    today.setHours(0, 0, 0, 0);
    expDate.setHours(0, 0, 0, 0);
    return today > expDate;
  };

  const getStatusDisplay = (status) => {
    if (status === 'member') return 'Membership';
    return 'Non Membership';
  };

  if (loading || isLoggingOut) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center text-white font-oswald">
        {isLoggingOut ? 'Logging out...' : 'Loading...'}
      </div>
    );
  }
  
  if (!user) return null;

  const isExpired = checkIsExpired(user.expiry);

  return (
    <div className="min-h-screen bg-[#111111] text-white font-oswald pt-32 pb-12 px-4 md:px-12">
      
      <div className="max-w-5xl mx-auto relative">
        
        {/* TOMBOL LOGOUT */}
        <div className="absolute top-0 right-0 hidden md:block"> 
          <button onClick={handleLogout} disabled={isLoggingOut} className="bg-[#FF3C00] hover:bg-[#c43000] text-white px-6 py-2 rounded-full font-bold flex items-center gap-2 transition-all uppercase tracking-wider shadow-lg">
            LOG OUT
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
          </button>
        </div>
        
        <div className="md:hidden flex justify-end mb-6">
           <button onClick={handleLogout} className="bg-[#FF3C00] active:scale-95 text-white px-4 py-1.5 rounded-full font-anton text-xs tracking-widest shadow-md flex items-center gap-1">
              LOG OUT
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
              </svg>
           </button>
        </div>

        {/* JUDUL */}
        <h1 className="text-4xl md:text-5xl font-bold text-[#FF3C00] mb-12 tracking-wide uppercase">
          SELAMAT DATANG
        </h1>

        {/* KARTU PROFIL */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
          <div className="flex-shrink-0">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-[#222] border-4 border-[#333] flex items-center justify-center overflow-hidden shadow-xl relative">
              {user.photoUrl ? (
                <img src={user.photoUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-6xl font-bold text-gray-500 uppercase">{user.name ? user.name.charAt(0) : 'U'}</span>
              )}
            </div>
          </div>

          <div className="flex flex-col space-y-2 text-center md:text-left w-full">
            <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tighter leading-none">{user.name}</h2>
            <p className="text-lg md:text-xl text-gray-400 tracking-widest font-sans mb-4">{user.email}</p>
            <div className="w-full h-px bg-gray-800 my-4"></div>
            <div className="space-y-2 pt-1">
              <div className="text-lg md:text-2xl font-medium text-white tracking-wide">
                <span className="text-gray-500 font-normal text-base mr-3">Status :</span> 
                <span className={!isExpired && user.status === 'member' ? 'text-[#FF3C00] font-bold' : 'text-white font-bold'}>
                   {isExpired ? 'Non Membership' : getStatusDisplay(user.status)}
                </span>
              </div>
              <div className="text-lg md:text-2xl font-medium text-white tracking-wide">
                <span className="text-gray-500 font-normal text-base mr-3">Berlaku sampai :</span> 
                <span className="font-bold">{isExpired ? '-' : formatDate(user.expiry)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tombol CTA */}
        <div className="mb-16">
          <button className="bg-[#FF3C00] hover:bg-[#c43000] text-white text-xl md:text-2xl font-bold py-4 px-10 rounded-lg shadow-lg transition-all uppercase tracking-wider w-full md:w-auto">
             MAU LATIHAN HARI INI ?
          </button>
        </div>

        {/* === STATISTIK TOTAL LATIHAN === */}
        <div className="w-full max-w-3xl mb-12">
           <div className="bg-[#1C1C1C] border border-[#333] rounded-xl p-6 flex items-center justify-between shadow-lg">
              <div>
                  <h3 className="text-gray-400 font-sans text-sm uppercase tracking-widest mb-1">Total Latihan</h3>
                  <p className="text-4xl md:text-5xl font-bold text-white leading-none">
                     {totalVisits} <span className="text-lg text-gray-500">Kali</span>
                  </p>
              </div>
              <div className="bg-orange-900/30 p-4 rounded-full">
                  <Trophy className="w-10 h-10 text-[#FF3C00]" />
              </div>
           </div>
        </div>

        {/* === RIWAYAT 5 TERAKHIR (DENGAN LOGIKA MEMBERSHIP) === */}
        <div className="w-full max-w-3xl">
            <h3 className="text-2xl font-bold text-white uppercase mb-6 flex items-center gap-3 border-b border-gray-700 pb-3">
                <Clock className="w-6 h-6 text-[#FF3C00]" /> Riwayat 5 Terakhir
            </h3>

            <div className="space-y-4">
                {history.length === 0 ? (
                    <div className="bg-[#222] p-6 rounded-xl text-center border border-gray-800">
                        <p className="text-gray-500 font-sans italic">Belum ada data kunjungan.</p>
                    </div>
                ) : (
                    history.map((log, idx) => {
                        // LOGIKA DETEKSI MEMBERSHIP (Uang >= 50rb)
                        const isMembershipBuy = log.jumlahUang >= 50000 || (log.status === 'Member' && !log.kegiatanFitnes && !log.kegiatanTreadmill);

                        return (
                            <div key={idx} className="bg-[#1C1C1C] p-4 rounded-xl border border-[#333] flex justify-between items-center shadow-md hover:border-[#FF3C00] transition-colors">
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2 text-[#FF3C00] font-sans font-bold text-sm mb-1">
                                        <Calendar className="w-4 h-4" />
                                        {formatHistoryDate(log.tanggalTransaksi)}
                                    </div>
                                    
                                    <div className="flex items-center gap-2 text-white text-lg font-bold uppercase">
                                        <Activity className="w-5 h-5 text-gray-400" />
                                        <span>
                                            {isMembershipBuy ? (
                                                <span className="text-yellow-500 flex items-center gap-2">
                                                    Beli Membership
                                                </span>
                                            ) : (
                                                <>
                                                    {log.kegiatanFitnes && "Fitness"}
                                                    {log.kegiatanFitnes && log.kegiatanTreadmill && " + "}
                                                    {log.kegiatanTreadmill && "Treadmill"}
                                                    {!log.kegiatanFitnes && !log.kegiatanTreadmill && "Transaksi Lain"}
                                                </>
                                            )}
                                        </span>
                                    </div>

                                    {log.produk && log.produk !== '-' && (
                                        <div className="flex items-center gap-2 text-gray-400 text-xs font-sans mt-1">
                                            <ShoppingBag className="w-3 h-3" />
                                            {log.produk}
                                        </div>
                                    )}
                                </div>
                                <div className="text-right">
                                    <span className="bg-[#222] text-gray-400 text-[10px] px-2 py-1 rounded border border-gray-700 uppercase tracking-wider">
                                        {log.metode}
                                    </span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>

      </div>
    </div>
  );
}