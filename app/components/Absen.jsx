'use client';

import { useState, useEffect, useMemo } from 'react';
import { db } from '../db/firebase';
import { 
  collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where 
} from 'firebase/firestore';
import { Search, Plus, Edit, Trash2, X, CheckSquare, Square, ChevronLeft, ChevronRight, Calendar, ShoppingBag, MinusCircle, Users, DollarSign, Crown } from 'lucide-react';

export default function Absen() {
  const [data, setData] = useState([]);
  const [memberList, setMemberList] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDateIndex, setActiveDateIndex] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  const [formData, setFormData] = useState({
    nama: '', 
    status: 'Non Member', 
    masaBerlaku: '', 
    kegiatanFitnes: false, 
    kegiatanTreadmill: false,
    produkList: [{ nama: '', qty: '' }], 
    jumlahUang: '', 
    tanggalTransaksi: new Date().toISOString().split('T')[0], 
    metode: 'Cash'
  });

  const fetchData = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "daily_logs"));
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      items.sort((a, b) => {
         const dateA = a.tanggalTransaksi?.seconds || 0;
         const dateB = b.tanggalTransaksi?.seconds || 0;
         return dateB - dateA; 
      });
      setData(items);
      setLoading(false);
    } catch (error) { console.error("Error:", error); setLoading(false); }
  };

  const fetchMembers = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "user"));
      const snap = await getDocs(q);
      setMemberList(snap.docs.map(doc => doc.data()));
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchData(); fetchMembers(); }, []);

  const getDateString = (timestamp) => {
    if (!timestamp) return '-';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatDateInput = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
    return date.toISOString().split('T')[0];
  };

  const groupedData = useMemo(() => {
    const groups = {};
    data.forEach(item => {
      const dateKey = getDateString(item.tanggalTransaksi);
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(item);
    });
    return groups;
  }, [data]);

  const uniqueDates = Object.keys(groupedData);

  let displayData = [];
  let currentViewTitle = "";

  if (searchTerm) {
    displayData = data.filter(item => 
      item.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDateString(item.tanggalTransaksi).toLowerCase().includes(searchTerm.toLowerCase())
    );
    currentViewTitle = `Hasil Pencarian: "${searchTerm}"`;
  } else {
    const currentDateKey = uniqueDates[activeDateIndex];
    displayData = groupedData[currentDateKey] || [];
    currentViewTitle = currentDateKey || "Tidak ada data";
    displayData.sort((a, b) => (a.tanggalTransaksi?.seconds || 0) - (b.tanggalTransaksi?.seconds || 0));
  }

  const stats = useMemo(() => {
    let fitness = 0, treadmill = 0, uang = 0, products = {};
    
    displayData.forEach(item => {
        if (item.kegiatanFitnes) fitness++;
        if (item.kegiatanTreadmill) treadmill++;
        
        uang += Number(item.jumlahUang || 0);

        if (item.produk && item.produk !== '-') {
            const list = item.produk.split(', ');
            list.forEach(p => {
                const match = p.match(/(.+)\s\((\d+)\)/);
                if (match) {
                    const pName = match[1].trim().toLowerCase(); 
                    const pQty = parseInt(match[2]);
                    products[pName] = (products[pName] || 0) + pQty;
                }
            });
        }
    });
    return { fitness, treadmill, uang, products };
  }, [displayData]);

  const prevDate = () => { if (activeDateIndex < uniqueDates.length - 1) setActiveDateIndex(prev => prev + 1); };
  const nextDate = () => { if (activeDateIndex > 0) setActiveDateIndex(prev => prev - 1); };

  const addProductRow = () => setFormData({ ...formData, produkList: [...formData.produkList, { nama: '', qty: '' }] });
  const removeProductRow = (i) => { const n = [...formData.produkList]; n.splice(i, 1); setFormData({ ...formData, produkList: n }); };
  const handleProductChange = (i, f, v) => { const n = [...formData.produkList]; n[i][f] = v; setFormData({ ...formData, produkList: n }); };

  const handleNameChange = (selectedName) => {
    const selectedMember = memberList.find(m => m.name === selectedName);
    let newStatus = 'Non Member';
    let newExpiry = '';

    if (selectedMember) {
        newStatus = selectedMember.membershipStatus === 'member' ? 'Member' : 'Non Member';
        if (selectedMember.membershipExpiry) {
            const date = selectedMember.membershipExpiry.seconds 
                ? new Date(selectedMember.membershipExpiry.seconds * 1000) 
                : new Date(selectedMember.membershipExpiry);
            newExpiry = date.toISOString().split('T')[0];
        }
    } 
    setFormData({ ...formData, nama: selectedName, status: newStatus, masaBerlaku: newExpiry });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const validProducts = formData.produkList.filter(p => p.nama.trim() !== '');
      const produkString = validProducts.length > 0 ? validProducts.map(p => `${p.nama} (${p.qty || 1})`).join(', ') : '-';
      
      const payload = {
        nama: formData.nama, 
        status: formData.status,
        masaBerlaku: formData.masaBerlaku ? new Date(formData.masaBerlaku) : null,
        kegiatanFitnes: formData.kegiatanFitnes, 
        kegiatanTreadmill: formData.kegiatanTreadmill, 
        produk: produkString,
        jumlahUang: Number(formData.jumlahUang), 
        tanggalTransaksi: new Date(formData.tanggalTransaksi), 
        metode: formData.metode
      };
      
      if (isEditing) await updateDoc(doc(db, "daily_logs", currentId), payload);
      else await addDoc(collection(db, "daily_logs"), payload);
      closeModal(); fetchData();
    } catch (error) { alert("Gagal menyimpan."); }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (confirm("Hapus data?")) { await deleteDoc(doc(db, "daily_logs", id)); setData(data.filter(i => i.id !== id)); }
  };

  const openAddModal = () => { 
      setIsEditing(false); 
      setFormData({ 
          nama: '', status: 'Non Member', masaBerlaku: '', 
          kegiatanFitnes: false, kegiatanTreadmill: false, 
          produkList: [{ nama: '', qty: '' }], jumlahUang: '', 
          tanggalTransaksi: new Date().toISOString().split('T')[0], metode: 'Cash' 
      }); 
      setIsModalOpen(true); 
  };
  
  const openEditModal = (item) => {
    setIsEditing(true); setCurrentId(item.id);
    const tglStr = formatDateInput(item.tanggalTransaksi);
    const masaStr = formatDateInput(item.masaBerlaku); 

    let parsedProduk = [{ nama: '', qty: '' }];
    if(item.produk && item.produk !== '-') {
       parsedProduk = item.produk.split(', ').map(str => { const m = str.match(/(.+)\s\((\d+)\)/); return m ? { nama: m[1], qty: m[2] } : { nama: str, qty: '' }; });
    }
    setFormData({ 
        nama: item.nama, 
        status: item.status || 'Non Member',
        masaBerlaku: masaStr,
        kegiatanFitnes: item.kegiatanFitnes, kegiatanTreadmill: item.kegiatanTreadmill, 
        produkList: parsedProduk, jumlahUang: item.jumlahUang, tanggalTransaksi: tglStr, metode: item.metode 
    }); setIsModalOpen(true);
  };
  
  const closeModal = () => { setIsModalOpen(false); setCurrentId(null); };
  const formatRp = (num) => `Rp ${num?.toLocaleString('id-ID')}`;

  return (
    <div className="w-full space-y-6 font-oswald">
      
      {/* PANEL REKAP */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#1C1C1C] p-5 rounded-xl border border-[#333] shadow-lg">
             <h3 className="text-white font-bold text-lg mb-2 flex items-center gap-2 uppercase border-b border-gray-700 pb-2"><Users className="w-5 h-5 text-blue-500" /> Kunjungan: <span className="text-[#FF3C00]">{currentViewTitle}</span></h3>
             <div className="flex justify-between text-gray-300 text-sm mb-1"><span>Fitness</span> <span className="font-bold text-white">{stats.fitness} Org</span></div>
             <div className="flex justify-between text-gray-300 text-sm"><span>Treadmill</span> <span className="font-bold text-white">{stats.treadmill} Org</span></div>
          </div>

          <div className="bg-[#1C1C1C] p-5 rounded-xl border border-[#333] shadow-lg">
             <h3 className="text-white font-bold text-lg mb-2 flex items-center gap-2 uppercase border-b border-gray-700 pb-2"><ShoppingBag className="w-5 h-5 text-green-500" /> Produk Terjual</h3>
             <div className="space-y-1 max-h-16 overflow-y-auto text-sm pr-1 custom-scrollbar">
                {Object.keys(stats.products).length === 0 ? <span className="text-gray-500 italic">Tidak ada penjualan.</span> : 
                  Object.entries(stats.products).map(([k,v]) => (
                    <div key={k} className="flex justify-between text-gray-300"><span className="capitalize">{k}</span> <span className="font-bold text-white">{v}</span></div>
                  ))
                }
             </div>
          </div>

          <div className="bg-[#1C1C1C] p-5 rounded-xl border border-[#333] shadow-lg flex flex-col justify-center items-center text-center">
             <h3 className="text-gray-400 font-bold text-sm mb-1 uppercase flex items-center gap-2"><DollarSign className="w-4 h-4 text-[#FF3C00]" /> Total Omzet</h3>
             <span className="text-3xl text-white font-bold tracking-wider">{formatRp(stats.uang)}</span>
          </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-[#1C1C1C] p-6 rounded-xl border border-[#333] shadow-2xl">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div><h2 className="text-3xl font-bold text-white uppercase tracking-wide border-l-4 border-[#FF3C00] pl-4">Tabel Transaksi</h2><p className="text-gray-400 text-sm ml-5 mt-1 font-sans">Data Harian Gym</p></div>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="relative group w-full"><input type="text" placeholder="Cari nama..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-[#2F3542] text-white pl-10 pr-4 py-2.5 rounded-lg focus:ring-2 focus:ring-[#FF3C00] w-full sm:w-64 font-sans outline-none text-sm" /><Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" /></div>
            <button onClick={openAddModal} className="bg-[#FF3C00] hover:bg-orange-700 text-white px-4 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg text-sm whitespace-nowrap"><Plus className="w-4 h-4" /> <span className="hidden sm:inline">DATA BARU</span><span className="sm:hidden">TAMBAH</span></button>
            </div>
        </div>

        {!searchTerm && uniqueDates.length > 0 && (
            <div className="flex items-center justify-between bg-[#222] p-3 rounded-t-lg border-b border-gray-700">
            <button onClick={prevDate} disabled={activeDateIndex >= uniqueDates.length - 1} className="text-white hover:text-[#FF3C00] disabled:text-gray-600 transition p-1"><ChevronLeft className="w-6 h-6" /></button>
            <div className="flex flex-col items-center"><div className="flex items-center gap-2 text-[#FF3C00] font-bold text-lg md:text-xl uppercase tracking-wider"><Calendar className="w-5 h-5 mb-1" />{uniqueDates[activeDateIndex]}</div></div>
            <button onClick={nextDate} disabled={activeDateIndex <= 0} className="text-white hover:text-[#FF3C00] disabled:text-gray-600 transition p-1"><ChevronRight className="w-6 h-6" /></button>
            </div>
        )}

        {/* TABEL DESKTOP SCROLLABLE */}
        <div className="hidden md:block overflow-x-auto border border-[#333] rounded-b-lg max-h-[500px] overflow-y-auto custom-scrollbar">
            <table className="w-full min-w-[1000px] text-left border-collapse relative">
            <thead className="bg-[#2a2a2a] text-white uppercase text-sm tracking-wider sticky top-0 z-10">
                <tr>
                <th className="p-3 border-r border-gray-700 text-center bg-[#2a2a2a]">NAMA</th>
                <th className="p-3 border-r border-gray-700 text-center bg-[#2a2a2a]">STATUS</th>
                <th className="p-3 border-r border-gray-700 text-center bg-[#2a2a2a]">MASA BERLAKU</th>
                <th className="p-3 border-r border-gray-700 text-center bg-[#2a2a2a]">KEGIATAN</th>
                <th className="p-3 border-r border-gray-700 bg-[#2a2a2a]">PRODUK</th>
                <th className="p-3 border-r border-gray-700 text-right bg-[#2a2a2a]">TOTAL</th>
                {searchTerm && <th className="p-3 border-r border-gray-700 text-center bg-[#2a2a2a]">TANGGAL</th>}
                <th className="p-3 border-r border-gray-700 text-center bg-[#2a2a2a]">METODE</th>
                <th className="p-3 text-center bg-[#2a2a2a]">AKSI</th>
                </tr>
            </thead>
            <tbody className="bg-[#F5F5F5] text-black font-sans text-sm">
                {displayData.map((item) => (
                <tr key={item.id} className="border-b border-gray-300 hover:bg-orange-50">
                    <td className="p-3 font-bold">{item.nama}</td>
                    <td className="p-3 text-center"><span className={`px-2 py-1 rounded text-xs font-bold uppercase ${item.status === 'Member' ? 'bg-green-200 text-green-800' : 'bg-gray-300 text-gray-700'}`}>{item.status}</span></td>
                    <td className="p-3 text-center text-xs font-bold text-gray-600">{getDateString(item.masaBerlaku)}</td>
                    <td className="p-3 text-center">
                      {item.kegiatanFitnes && <span className="text-[#FF3C00] font-bold mr-2">FITNES</span>}
                      {item.kegiatanTreadmill && <span className="text-blue-600 font-bold">TREADMILL</span>}
                    </td>
                    <td className="p-3">{item.produk}</td>
                    <td className="p-3 text-right font-bold">{formatRp(item.jumlahUang)}</td>
                    {searchTerm && <td className="p-3 text-center text-xs">{getDateString(item.tanggalTransaksi)}</td>}
                    <td className="p-3 text-center uppercase font-bold text-xs text-gray-600">{item.metode}</td>
                    <td className="p-3 flex justify-center gap-2">
                    <button onClick={() => openEditModal(item)} className="p-1.5 bg-blue-100 text-blue-600 rounded"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-1.5 bg-red-100 text-red-600 rounded"><Trash2 className="w-4 h-4" /></button>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        
        {/* MOBILE CARD VIEW SCROLLABLE */}
        <div className="md:hidden space-y-3 mt-3 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
            {displayData.map((item) => (
                <div key={item.id} className="bg-[#222] p-4 rounded-lg border border-gray-700 shadow-md">
                    <div className="flex justify-between">
                        <h4 className="text-white font-bold">{item.nama}</h4>
                        <div className="flex gap-2"><button onClick={() => openEditModal(item)} className="text-blue-400"><Edit className="w-5 h-5" /></button><button onClick={() => handleDelete(item.id)} className="text-red-400"><Trash2 className="w-5 h-5" /></button></div>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase inline-block ${item.status === 'Member' ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'}`}>{item.status}</span>
                        <span className="text-gray-400 text-[10px] italic">{getDateString(item.masaBerlaku)}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
                       {item.kegiatanFitnes && <span className="bg-[#FF3C00]/20 text-[#FF3C00] px-2 py-1 rounded border border-[#FF3C00]/50">FITNES</span>}
                       {item.kegiatanTreadmill && <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded border border-blue-500/50">TREADMILL</span>}
                    </div>
                    <div className="text-sm text-gray-400 mt-3 flex justify-between border-t border-gray-700 pt-2">
                        <span className="text-gray-500">{item.metode}</span>
                        <span className="text-[#FF3C00] font-bold text-lg">{formatRp(item.jumlahUang)}</span>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* MODAL FORM */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
          <div className="bg-[#222] w-full max-w-lg rounded-xl border border-[#FF3C00] shadow-2xl flex flex-col max-h-[90vh]">
            <div className="bg-[#FF3C00] p-4 flex justify-between items-center"><h3 className="text-white font-bold text-lg uppercase">{isEditing ? 'Edit Data' : 'Tambah Data'}</h3><button onClick={closeModal}><X className="w-6 h-6 text-white" /></button></div>
            <div className="p-5 overflow-y-auto font-sans text-gray-300 space-y-4">
              <form id="absenForm" onSubmit={handleSubmit} className="grid grid-cols-1 gap-3">
                <div><label className="text-xs font-bold text-[#FF3C00]">Nama Member</label><input list="memberSuggestions" value={formData.nama} onChange={(e) => handleNameChange(e.target.value)} placeholder="Ketik atau pilih nama..." className="w-full bg-[#2F3542] p-2 rounded border-gray-600 text-white font-bold" required /><datalist id="memberSuggestions">{memberList.map((member, idx) => (<option key={idx} value={member.name} />))}</datalist></div>
                
                <div className="grid grid-cols-2 gap-3">
                   <div><label className="text-xs font-bold text-[#FF3C00]">Status</label><select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-[#2F3542] p-2 rounded border-gray-600 text-white"><option value="Non Member">Non Member</option><option value="Member">Member</option></select></div>
                   <div><label className="text-xs font-bold text-[#FF3C00]">Masa Berlaku</label><input type="date" value={formData.masaBerlaku} onChange={e => setFormData({...formData, masaBerlaku: e.target.value})} className="w-full bg-[#2F3542] p-2 rounded border-gray-600 text-white" /></div>
                </div>

                <div className="bg-[#2F3542] p-3 rounded border border-gray-600 flex flex-wrap gap-4">
                    <label className="flex gap-2 items-center"><input type="checkbox" checked={formData.kegiatanFitnes} onChange={e => setFormData({...formData, kegiatanFitnes: e.target.checked})} className="accent-[#FF3C00] w-5 h-5" /> Fitnes</label>
                    <label className="flex gap-2 items-center"><input type="checkbox" checked={formData.kegiatanTreadmill} onChange={e => setFormData({...formData, kegiatanTreadmill: e.target.checked})} className="accent-[#FF3C00] w-5 h-5" /> Treadmill</label>
                </div>
                
                <div><div className="flex justify-between items-center mb-1"><label className="text-xs font-bold text-[#FF3C00]">Produk</label><button type="button" onClick={addProductRow} className="text-xs bg-[#FF3C00] px-2 py-1 rounded text-white hover:bg-orange-700">+ Item</button></div><div className="space-y-2">{formData.produkList.map((prod, idx) => (<div key={idx} className="flex gap-2 items-center"><input type="text" placeholder="Nama Produk" value={prod.nama} onChange={(e) => handleProductChange(idx, 'nama', e.target.value)} className="w-full bg-[#2F3542] p-2 rounded border-gray-600 text-white text-sm" /><input type="number" placeholder="Qty" value={prod.qty} onChange={(e) => handleProductChange(idx, 'qty', e.target.value)} className="w-20 bg-[#2F3542] p-2 rounded border-gray-600 text-white text-sm text-center" />{formData.produkList.length > 1 && <button type="button" onClick={() => removeProductRow(idx)} className="text-red-500"><MinusCircle className="w-5 h-5" /></button>}</div>))}</div></div>
                <div className="grid grid-cols-2 gap-3"><div><label className="text-xs font-bold text-[#FF3C00]">Uang (Rp)</label><input type="number" required value={formData.jumlahUang} onChange={e => setFormData({...formData, jumlahUang: e.target.value})} className="w-full bg-[#2F3542] p-2 rounded border-gray-600 text-white" /></div><div><label className="text-xs font-bold text-[#FF3C00]">Tanggal</label><input type="date" required value={formData.tanggalTransaksi} onChange={e => setFormData({...formData, tanggalTransaksi: e.target.value})} className="w-full bg-[#2F3542] p-2 rounded border-gray-600 text-white" /></div></div>
                <div><label className="text-xs font-bold text-[#FF3C00]">Metode</label><div className="flex gap-4 mt-1">{['Cash', 'QRIS'].map(m => (<label key={m} className="flex gap-2 items-center"><input type="radio" name="metode" value={m} checked={formData.metode === m} onChange={e => setFormData({...formData, metode: e.target.value})} className="accent-[#FF3C00]" /> {m}</label>))}</div></div>
              </form>
            </div>
            <div className="p-4 border-t border-gray-700 flex justify-end gap-3 bg-[#1a1a1a]">
              <button onClick={closeModal} className="px-4 py-2 rounded bg-gray-600 text-white text-sm font-bold">Batal</button>
              <button type="submit" form="absenForm" disabled={loading} className="px-4 py-2 rounded bg-[#FF3C00] text-white text-sm font-bold">{loading ? '...' : 'SIMPAN'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}