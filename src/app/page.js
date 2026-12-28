import HeroSlider from "@/components/home/HeroSlider";
import AdvertisedTickets from "@/components/home/AdvertisedTickets";
import LatestTickets from "@/components/home/LatestTickets";
import PopularRoutes from "@/components/home/PopularRoutes";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function HomePage() {
  return (
    <div className="space-y-20">
      <HeroSlider />
      <AdvertisedTickets />
      <LatestTickets />
      <PopularRoutes />
      <WhyChooseUs />
    </div>
  );
}