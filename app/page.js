import Image from "next/image";
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Exp from "./components/Exp";
import Footer from "./components/Footer";

export default function Home() {
  return (
     <div>
      
      <Hero/>
      <Exp/>
      <Footer/>
     </div>
  );
}
