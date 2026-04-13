'use client';

// Perhatikan jumlah titiknya (..)
import AdminHeader from "../components/Admin"; // atau "../components/Admin" jika nama filenya Admin.jsx
import AdminNav from "../components/AdminNav";       
import Absen from "../components/Absen";             
import MemberTable from "../components/MemberTable"; 

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-darkGray text-white pt-32 pb-20 px-4 md:px-10 font-oswald scroll-smooth">
      
      <AdminHeader />

      <AdminNav />

      <div className="max-w-7xl mx-auto space-y-24"> 
        
        <section id="transaksi-section" className="scroll-mt-32">
           <Absen />
        </section>

        <section id="member-section" className="scroll-mt-32">
           <MemberTable />
        </section>

      </div>

    </div>
  );
}