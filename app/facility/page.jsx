import Link from 'next/link';
import Image from 'next/image';
import Navbar from '../components/Navbar';


export default function FacilityPage(){
    return (
        <><>
            <Navbar />
        </><div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
                <div className="max-w-md w-full text-center">
                    <h1 className="text-3xl font-bold text-gray-800 mb-4">Facility Page</h1>
                    <p className="text-lg text-gray-600 mb-8">
                        Welcome to the facility page. Here you can find information about our facilities.
                    </p>
                    <Link
                        href="/"
                        className="px-6 py-3 bg-orange-600 text-white font-medium rounded-lg hover:bg-orange-500 transition-colors"
                    >
                        Back to Home
                    </Link>
                </div>
            </div></>
    ); 
}