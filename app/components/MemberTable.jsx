'use client';

import { useState, useEffect } from 'react';
import { db } from '../db/firebase';
import { collection, updateDoc, deleteDoc, doc, query, where, writeBatch, onSnapshot } from 'firebase/firestore';
import { Edit, Trash2, X, Search, CheckCircle, XCircle, Save, AlertCircle, MessageCircle, Phone, User, CreditCard, Send, Clock } from 'lucide-react';

export default function MemberTable() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [originalName, setOriginalName] = useState('');
  const [formData, setFormData] = useState({ name: '', status: 'non-member', expiry: '', phoneNumber: '' });
  
  const [isWaModalOpen, setIsWaModalOpen] = useState(false);
  const [selectedUserForWa, setSelectedUserForWa] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "user"));
    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const items = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (const docSnap of querySnapshot.docs) {
        let data = docSnap.data();
        const uid = docSnap.id;
        let isExpired = false;
        if (data.membershipExpiry) {
           const expDate = data.membershipExpiry.seconds ? new Date(data.membershipExpiry.seconds * 1000) : new Date(data.membershipExpiry);
           expDate.setHours(0, 0, 0, 0);
           if (today > expDate) isExpired = true;
        }
        if (isExpired && data.membershipStatus === 'member') {
           updateDoc(doc(db, "users", uid), { membershipStatus: 'non-member', membershipExpiry: null });
           data.membershipStatus = 'non-member'; data.membershipExpiry = null;
        }
        items.push({ id: uid, ...data });
      }
      setUsers(items);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const checkIsExpired = (expiryTimestamp) => {
    if (!expiryTimestamp) return false; 
    const today = new Date();
    const expDate = expiryTimestamp.seconds ? new Date(expiryTimestamp.seconds * 1000) : new Date(expiryTimestamp);
    today.setHours(0, 0, 0, 0); expDate.setHours(0, 0, 0, 0);
    return today > expDate;
  };

  const openWaModal = (user) => {
    if (!user.phoneNumber) { alert("Nomor WA belum diisi!"); return; }
    setSelectedUserForWa(user); setIsWaModalOpen(true);
  };

  const sendWhatsApp = (type) => {
    const user = selectedUserForWa;
    let number = user.phoneNumber.replace(/\D/g, '');
    if (number.startsWith('0')) number = '62' + number.substring(1);
    let message = "";
    if (type === 'kangen') message = `Halo Kak ${user.name} 👋,%0A%0AKami dari *Lasguard Gym*.%0ASudah lama nih nggak kelihatan latihan. Apa kabar kak?`;
    else if (type === 'offer') message = `Halo Kak ${user.name},%0A%0AMau info nih dari *Lasguard Gym*.%0ABerminat untuk *Beli/Perpanjang Membership*?`;
    else message = `Halo Kak ${user.name},%0A%0A`;
    window.open(`https://wa.me/${number}?text=${message}`, '_blank');
    setIsWaModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (confirm("Yakin hapus user ini?")) { await deleteDoc(doc(db, "users", id)); }
  };

  const openEditModal = (user) => {
    setCurrentId(user.id);
    setOriginalName(user.name);
    let dateStr = '';
    if (user.membershipExpiry) {
      const date = user.membershipExpiry.seconds ? new Date(user.membershipExpiry.seconds * 1000) : new Date(user.membershipExpiry);
      dateStr = date.toISOString().split('T')[0];
    }
    setFormData({ name: user.name, status: user.membershipStatus || 'non-member', expiry: dateStr, phoneNumber: user.phoneNumber || '' });
    setIsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const userRef = doc(db, "users", currentId);
      await updateDoc(userRef, {
        name: formData.name,
        membershipStatus: formData.status,
        membershipExpiry: formData.expiry ? new Date(formData.expiry) : null,
        phoneNumber: formData.phoneNumber
      });
      if (originalName !== formData.name) {
        const qLogs = query(collection(db, "daily_logs"), where("nama", "==", originalName));
        const logSnap = await getDocs(qLogs);
        const batch = writeBatch(db);
        logSnap.docs.forEach((doc) => { batch.update(doc.ref, { nama: formData.name }); });
        await batch.commit();
      }
      alert("Data Berhasil Diupdate!");
      setIsModalOpen(false); 
    } catch (error) { console.error(error); alert("Gagal update data."); }
  };

  const filteredUsers = users.filter(user => user.name?.toLowerCase().includes(searchTerm.toLowerCase()) || user.email?.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="text-white text-center py-10 font-oswald">Loading Users...</div>;

  return (
    <div className="w-full bg-[#1C1C1C] p-6 rounded-xl border border-[#333] shadow-2xl font-oswald">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div><h2 className="text-3xl font-bold text-white uppercase tracking-wide border-l-4 border-[#FF3C00] pl-4">Kelola Membership</h2><p className="text-gray-400 text-sm ml-5 mt-1 font-sans">Atur status member dan nomor kontak.</p></div>
        <div className="relative group w-full md:w-auto"><input type="text" placeholder="Cari nama..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-[#2F3542] text-white pl-10 pr-4 py-2.5 rounded-lg focus:ring-2 focus:ring-[#FF3C00] w-full sm:w-64 font-sans outline-none" /><Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" /></div>
      </div>

      {/* DESKTOP TABLE SCROLLABLE */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-[#333] max-h-[500px] overflow-y-auto custom-scrollbar">
        <table className="w-full min-w-[900px] border-collapse text-left relative">
          <thead className="bg-[#222] text-white uppercase text-sm tracking-wider sticky top-0 z-10">
            <tr>
                <th className="p-4 border-b border-gray-700 text-center w-16 bg-[#222]">NO</th>
                <th className="p-4 border-b border-gray-700 bg-[#222]">USER INFO</th>
                <th className="p-4 border-b border-gray-700 text-center bg-[#222]">STATUS</th>
                <th className="p-4 border-b border-gray-700 text-center bg-[#222]">BERLAKU SAMPAI</th>
                <th className="p-4 border-b border-gray-700 text-center bg-[#222]">TERAKHIR LATIHAN</th>
                <th className="p-4 border-b border-gray-700 text-center w-40 bg-[#222]">WHATSAPP</th>
                <th className="p-4 border-b border-gray-700 text-center w-24 bg-[#222]">AKSI</th>
            </tr>
          </thead>
          <tbody className="bg-[#F5F5F5] text-black font-sans font-medium text-sm">
            {filteredUsers.map((user, index) => {
                const isMember = user.membershipStatus === 'member';
                return (
                  <tr key={user.id} className="border-b border-gray-300 hover:bg-orange-50 transition-colors">
                    <td className="p-3 text-center font-bold">{index + 1}</td>
                    <td className="p-3"><div className="flex flex-col"><span className="font-bold text-gray-800">{user.name}</span><span className="text-xs text-gray-500 lowercase">{user.email}</span>{user.phoneNumber && <span className="text-xs text-blue-600 font-bold mt-1 flex items-center gap-1"><Phone className="w-3 h-3"/> {user.phoneNumber}</span>}</div></td>
                    <td className="p-3 text-center"><span className={`px-3 py-1 rounded-full text-xs font-bold uppercase inline-flex items-center gap-1 ${isMember ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-gray-200 text-gray-600 border border-gray-300'}`}>{isMember ? <CheckCircle className="w-3 h-3"/> : <XCircle className="w-3 h-3"/>} {isMember ? 'MEMBER' : 'NON'}</span></td>
                    <td className="p-3 text-center font-bold text-gray-700">{formatDate(user.membershipExpiry)}</td>
                    <td className="p-3 text-center text-gray-700 flex justify-center items-center gap-1">{user.lastWorkout ? <><Clock className="w-3 h-3 text-[#FF3C00]" /><span className="font-bold text-xs">{formatDate(user.lastWorkout)}</span></> : '-'}</td>
                    <td className="p-3 text-center">{user.phoneNumber ? <button onClick={() => openWaModal(user)} className="flex items-center justify-center gap-2 px-3 py-1.5 rounded shadow-sm transition mx-auto text-xs font-bold text-white bg-green-600 hover:bg-green-700"><MessageCircle className="w-4 h-4" /> Chat</button> : <span className="text-gray-400 text-xs italic">No Phone</span>}</td>
                    <td className="p-3"><div className="flex justify-center gap-2"><button onClick={() => openEditModal(user)} className="p-1.5 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"><Edit className="w-4 h-4" /></button><button onClick={() => handleDelete(user.id)} className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200"><Trash2 className="w-4 h-4" /></button></div></td>
                  </tr>
                );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARD SCROLLABLE */}
      <div className="md:hidden space-y-3 mt-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
        {filteredUsers.map((user) => {
            const isMember = user.membershipStatus === 'member';
            return (
                <div key={user.id} className="bg-[#222] p-4 rounded-lg border border-gray-700 shadow-md">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <h4 className="text-white font-bold">{user.name}</h4>
                            <p className="text-gray-400 text-xs font-sans lowercase">{user.email}</p>
                            {user.phoneNumber && <p className="text-blue-400 text-xs flex items-center gap-1 mt-1"><Phone className="w-3 h-3" /> {user.phoneNumber}</p>}
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => openEditModal(user)} className="p-1.5 bg-blue-900/30 text-blue-400 rounded"><Edit className="w-5 h-5" /></button>
                            <button onClick={() => handleDelete(user.id)} className="p-1.5 bg-red-900/30 text-red-400 rounded"><Trash2 className="w-5 h-5" /></button>
                        </div>
                    </div>
                    <div className="h-px bg-gray-700 w-full mb-3"></div>
                    <div className="grid grid-cols-2 gap-y-3 text-sm font-sans">
                        <div><span className="text-gray-500 text-[10px] uppercase block mb-1">Status</span><span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase inline-flex items-center gap-1 ${isMember ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'}`}>{isMember ? <CheckCircle className="w-3 h-3"/> : <XCircle className="w-3 h-3"/>} {isMember ? 'MEMBER' : 'NON'}</span></div>
                        <div className="text-right"><span className="text-gray-500 text-[10px] uppercase block mb-1">Berlaku Sampai</span><span className="text-white font-bold">{formatDate(user.membershipExpiry)}</span></div>
                        <div><span className="text-gray-500 text-[10px] uppercase block mb-1">Terakhir Latihan</span><span className="text-[#FF3C00] font-bold flex items-center gap-1">{user.lastWorkout ? <><Clock className="w-3 h-3" /> {formatDate(user.lastWorkout)}</> : '-'}</span></div>
                        <div className="col-span-2 mt-1">{user.phoneNumber ? (<button onClick={() => openWaModal(user)} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded flex items-center justify-center gap-2 text-xs font-bold transition shadow-sm"><MessageCircle className="w-4 h-4" /> Chat WhatsApp</button>) : (<div className="w-full bg-gray-700 text-gray-500 py-2 rounded text-center text-xs italic border border-gray-600">No Phone Number</div>)}</div>
                    </div>
                </div>
            );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
          <div className="bg-[#222] w-full max-w-md rounded-xl border border-[#FF3C00] shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-[#FF3C00] p-4 flex justify-between items-center"><h3 className="text-white font-bold text-lg uppercase tracking-wide">Update Data</h3><button onClick={() => setIsModalOpen(false)} className="text-white hover:bg-white/20 rounded-full p-1"><X className="w-6 h-6" /></button></div>
            <div className="p-6 font-sans text-gray-300 space-y-4">
              <div className="text-center border-b border-gray-700 pb-4 mb-4"><h4 className="text-white text-xl font-bold uppercase">{formData.name}</h4></div>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div><label className="text-xs font-bold text-[#FF3C00] mb-1 block uppercase">Nama Member</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-[#2F3542] p-3 rounded border border-gray-600 text-white outline-none focus:border-[#FF3C00] transition font-bold" /></div>
                <div><label className="text-xs font-bold text-[#FF3C00] mb-1 block uppercase">Nomor WhatsApp</label><input type="text" placeholder="Contoh: 08..." value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} className="w-full bg-[#2F3542] p-3 rounded border border-gray-600 text-white outline-none focus:border-[#FF3C00] transition" /></div>
                <div><label className="text-xs font-bold text-[#FF3C00] mb-1 block uppercase">Status</label><select value={formData.status} onChange={(e) => { const s = e.target.value; setFormData({...formData, status: s, expiry: s==='non-member'?'':formData.expiry}); }} className="w-full bg-[#2F3542] p-3 rounded border border-gray-600 text-white outline-none focus:border-[#FF3C00] transition"><option value="non-member">Non Member</option><option value="member">Member</option></select></div>
                <div><label className="text-xs font-bold text-[#FF3C00] mb-1 block uppercase">Berlaku Sampai</label><input type="date" value={formData.expiry} onChange={(e) => setFormData({...formData, expiry: e.target.value})} className="w-full bg-[#2F3542] p-3 rounded border border-gray-600 text-white outline-none focus:border-[#FF3C00] transition" /></div>
                <button type="submit" className="w-full bg-[#FF3C00] hover:bg-orange-700 text-white font-bold py-3 rounded uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg mt-2"><Save className="w-5 h-5" /> Simpan Perubahan</button>
              </form>
            </div>
          </div>
        </div>
      )}
      
      {isWaModalOpen && selectedUserForWa && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
          <div className="bg-[#222] w-full max-w-md rounded-xl border border-green-500 shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-green-600 p-4 flex justify-between items-center"><h3 className="text-white font-bold text-lg uppercase flex items-center gap-2"><MessageCircle className="w-5 h-5" /> Kirim WhatsApp</h3><button onClick={() => setIsWaModalOpen(false)}><X className="w-6 h-6 text-white" /></button></div>
            <div className="p-6 space-y-3 font-sans">
              <p className="text-gray-300 text-sm mb-2">Pilih pesan untuk <span className="text-white font-bold uppercase">{selectedUserForWa.name}</span>:</p>
              <button onClick={() => sendWhatsApp('kangen')} className="w-full bg-[#2F3542] hover:bg-blue-900/50 border border-blue-500 text-white py-3 px-4 rounded text-left flex items-center gap-3 transition"><User className="w-5 h-5 text-blue-500" /><div><span className="block font-bold text-sm text-blue-400">Sapaan / Ajak Latihan</span><span className="block text-xs text-gray-400">"Hai, sudah lama nggak latihan nih..."</span></div></button>
              <button onClick={() => sendWhatsApp('offer')} className="w-full bg-[#2F3542] hover:bg-yellow-900/50 border border-yellow-500 text-white py-3 px-4 rounded text-left flex items-center gap-3 transition"><CreditCard className="w-5 h-5 text-yellow-500" /><div><span className="block font-bold text-sm text-yellow-400">Tawaran Membership</span><span className="block text-xs text-gray-400">"Hai, mau beli/perpanjang member?..."</span></div></button>
              <button onClick={() => sendWhatsApp('custom')} className="w-full bg-[#2F3542] hover:bg-gray-700 border border-gray-500 text-white py-3 px-4 rounded text-left flex items-center gap-3 transition"><Send className="w-5 h-5 text-gray-400" /><div><span className="block font-bold text-sm text-gray-300">Chat Manual</span><span className="block text-xs text-gray-400">Buka chat kosong.</span></div></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}