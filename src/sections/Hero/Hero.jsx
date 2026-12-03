import RoleTag from "../../components/defaults/RoleTag";
import HeroHeading from "./HeroHeading";
import ContactButton from "../../components/defaults/ContactButton";
import Navbar from "../../components/NavBar/Navbar";
import SocialLinks from "../../components/defaults/SocialLinks";


export default function Hero() {
  return (
    <section
      className="min-h-screen px-5 pt-32 pb-12"
      style={{
        background:
          "radial-gradient(ellipse at 80% 100%, var(--purple-dark-royal), transparent 60%)",
      }}
    >
      <Navbar />
      <div className="mx-auto max-w-5xl flex flex-col gap-8 md:max-w-3xl">
        <RoleTag>AI Engineer · Developer & UI/UX Designer</RoleTag>
        <HeroHeading />
        <div className="flex flex-col gap-6 mt-4 w-full md:max-w-md">
          <ContactButton />
      
          <SocialLinks />
        </div>

      </div>
    </section>
  );
}