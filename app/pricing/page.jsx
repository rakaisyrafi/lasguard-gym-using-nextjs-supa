
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '../components/Navbar';
import Pricing from '../components/Price';
import Produk from '../components/Produk';
import Footer from '../components/Footer';

export default function MembershipPage() {
    return (
    <div>  
    <Navbar />
    <br/>
    <Pricing />   
    <Produk />
    <Footer />
    </div>         
    );
}