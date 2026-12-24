import Hero from "../components/Hero";
import Benefits from "../components/Benefits";
import TopCategories from "../components/TopCategories";
import FeaturedProducts from "../components/FeaturedProducts";
import DealsSection from "../components/DealsSection";
import CTA from "../components/CTA";
import RecentlyViewed from "../components/RecentlyViewed";

import "../styles/Home.scss";

export default function Home() {
    return (
        <main className="home-page">
            <Hero />
            <Benefits />
            <TopCategories />
            <FeaturedProducts />
            <DealsSection />
            <RecentlyViewed />
            <CTA />
        </main>
    );
}
