import { FaGithub, FaLinkedin } from "react-icons/fa6";
import SocialLink from "../../components/defaults/SocialLink";

const socials = [
  { icon: FaGithub, label: "GitHub", href: "https://github.com/your-username" },
  { icon: FaLinkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/lamoudi-isra-109294296?utm_source=share_via&utm_content=profile&utm_medium=member_android" },
];

export default function SocialLinks() {
  return (
    <div className="flex w-full items-center justify-between px-1">
      {socials.map((s) => (
        <SocialLink key={s.label} {...s} />
      ))}
    </div>
  );
}
