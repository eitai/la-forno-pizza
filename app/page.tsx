import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Hero from "@/components/Hero";
import ScrubStory from "@/components/sections/ScrubStory";
import PizzaBuilder from "@/components/sections/PizzaBuilder";
import Menu from "@/components/sections/Menu";
import About from "@/components/sections/About";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <Hero />
        <ScrubStory />
        <PizzaBuilder />
        <Menu />
        <About />
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
