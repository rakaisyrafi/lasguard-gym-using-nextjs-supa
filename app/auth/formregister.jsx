'use client';

import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../db/firebase';
import { db } from '../db/firebase';
import { setDoc, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Password dan konfirmasi password tidak sama');
            setLoading(false);
            return;
        }

        try {
            // 1. Register ke Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );

            const user = userCredential.user;

            // 2. Simpan data user ke Firestore
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                name: formData.name,
                email: formData.email,
                role: "user", // <-- Default role
                createdAt: new Date()
            });

            router.push('/login');

        } catch (err) {
            let errorMessage = 'Terjadi kesalahan saat pendaftaran';
            switch (err.code) {
                case 'auth/email-already-in-use':
                    errorMessage = 'Email sudah terdaftar';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'Password terlalu lemah (minimal 6 karakter)';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Email tidak valid';
                    break;
                default:
                    errorMessage = err.message;
            }
            setError(errorMessage);
            setLoading(false);
        }
    };

    return (
        // PERBAIKAN POSISI DI SINI:
        // Ubah 'py-12' menjadi 'pt-32 pb-12'
        // pt-32 memberikan jarak dari atas supaya tidak tertutup navbar
        <div className="min-h-screen bg-darkGray flex flex-col justify-center pt-32 pb-12 sm:px-6 lg:px-8">
            
            {/* Header dengan tema gym */}
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <h2 className="text-3xl font-extrabold font-oswald-bold text-orange">
                    LASGUARD GYM
                </h2>
                <p className="mt-2 text-sm font-oswald text-lightGray">
                    Daftar akun baru 
                </p>
            </div>

            {/* Form Register */}
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-gray2f py-8 px-6 shadow-lg rounded-lg sm:px-10">
                    {error && (
                        <div className="mb-4 p-3 bg-red-900 text-red-100 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleRegister} className="mb-0 space-y-6">
                        <div>
                            <label htmlFor="name" className="block text-sm font-oswald-bold text-lightGray">
                                Nama
                            </label>
                            <div className="mt-1">
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray55 text-white px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-oswald-bold text-lightGray">
                                Email
                            </label>
                            <div className="mt-1">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray55 text-white px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-oswald-bold text-lightGray">
                                Password
                            </label>
                            <div className="mt-1">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    minLength={6}
                                    className="w-full bg-gray55 text-white px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                                />
                            </div>
                            <p className="mt-2 text-xs font-oswald text-lightGray">
                                Password minimal 6 karakter
                            </p>
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-oswald-bold text-lightGray">
                                Konfirmasi Password
                            </label>
                            <div className="mt-1">
                                <input
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    className="w-full bg-gray55 text-white px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-600"
                                />
                            </div>
                        </div>

                        <div className="flex items-center">
                            <input
                                id="terms"
                                name="terms"
                                type="checkbox"
                                required
                                className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-600 rounded bg-gray-700"
                            />
                            <label htmlFor="terms" className="ml-2 block text-sm text-lightGray font-oswald">
                                Saya menyetujui syarat dan ketentuan
                            </label>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-oswald text-lightGray bg-orange hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                            >
                                {loading ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Mendaftarkan...
                                    </span>
                                ) : 'Daftar Sekarang'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-600"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-gray55 text-lightGray font-oswald">
                                    Sudah punya akun?
                                </span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <Link 
                                href="/login" 
                                className="w-full flex justify-center py-2 px-4 border border-gray-600 rounded-md shadow-sm text-sm font-oswald text-lightGray bg-gray55 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                            >
                                Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}