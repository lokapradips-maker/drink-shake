import { useCallback, useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "./components/Navbar";
import Experience from "./components/Experience";
import Collection from "./components/Collection";
import FlavourModal from "./components/FlavourModal";
import Why from "./components/Why";
import Offers from "./components/Offers";
import Order from "./components/Order";
import CartDrawer from "./components/CartDrawer";
import FinalSection from "./components/FinalSection";
import Footer from "./components/Footer";
import { CartProvider } from "./lib/cart";
import { initSmoothScroll, scrollToId } from "./lib/scroll";
import type { FlavourId } from "./lib/data";

export default function App() {
  const [details, setDetails] = useState<FlavourId | null>(null);
  const [flavour, setFlavour] = useState<FlavourId>("strawberry");

  useEffect(() => {
    const stop = initSmoothScroll();
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return stop;
  }, []);

  const closeDetails = useCallback(() => setDetails(null), []);
  const order = useCallback((id?: FlavourId) => {
    if (id) setFlavour(id);
    scrollToId("order");
  }, []);

  return (
    <CartProvider>
      <Navbar />
      <main>
        <Experience onDetails={setDetails} onOrder={order} />
        <Collection onDetails={setDetails} />
        <Why />
        <Offers onOrder={() => order("mango")} />
        <Order flavour={flavour} onFlavour={setFlavour} />
        <FinalSection />
      </main>
      <Footer />
      {details && <FlavourModal id={details} onClose={closeDetails} />}
      <CartDrawer />
    </CartProvider>
  );
}
