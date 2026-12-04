import Image from "next/image";
import Link from "next/link";

type AuthLogoProps = {
  className: string;
};

export default function AuthLogo({ className }: AuthLogoProps) {
  return (
    <Link href="/music/main">
      <div className={className}>
        <Image
          src="/img/logo_modal.png"
          alt="logo"
          width={140}
          height={21}
          priority
        />
      </div>
    </Link>
  );
}
