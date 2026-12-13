'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import {
  FaDiscord,
  FaFacebook,
  FaInstagram,
  FaSteam,
  FaTiktok,
  FaTwitch,
  FaYoutube,
} from 'react-icons/fa';
import { SiX } from 'react-icons/si';

import { useStore } from '@/hooks/use-api';
import type { Store } from '@/lib/schemas';

interface FooterProps {
  initialStore?: Store | null;
}

const DISCORD_URL = 'https://discord.gg/rustyspoons';

const links: { label: string; href: Route }[] = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Prize Spins', href: '/prize-spins' as Route },
  { label: 'Top Supporters', href: '/top-supporters' },
  { label: 'Cart', href: '/cart' },
];

const socials = [
  { key: 'discord', label: 'Discord', Icon: FaDiscord },
  { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
  { key: 'tiktok', label: 'TikTok', Icon: FaTiktok },
  { key: 'twitch', label: 'Twitch', Icon: FaTwitch },
  { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
  { key: 'facebook', label: 'Facebook', Icon: FaFacebook },
  { key: 'twitter', label: 'X', Icon: SiX },
  { key: 'steam', label: 'Steam', Icon: FaSteam },
] as const;

export function Footer({ initialStore }: FooterProps) {
  const { data: fetchedStore } = useStore();
  const store = fetchedStore || initialStore;
  const year = new Date().getFullYear();

  const activeSocials = socials.filter(
    (social) => store?.social_medias?.[social.key]
  );

  return (
    <footer className="mt-auto border-t border-[#765039]/25 bg-[#080706]">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          {/* BRAND */}
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/rr1-logo.png"
                alt="RustySpoons logo"
                width={44}
                height={44}
                className="rounded-xl"
              />
              <span className="text-lg font-black uppercase tracking-tight text-white">
                RustySpoons Remastered
              </span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-7 text-[#a99b8e]">
              The RR1 Survival Network. A Rust Console Edition community
              server.
            </p>

            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-3 bg-[#c45c2d] px-6 py-3 text-xs font-black uppercase tracking-[0.15em] text-white transition hover:bg-[#e07842]"
            >
              <FaDiscord className="h-4 w-4" />
              Join Discord
            </a>
          </div>

          {/* LINKS */}
          <nav aria-label="Footer">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              Quick links
            </p>

            <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-[#a99b8e] transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              ))}

              {store?.menu_links?.map((item, index) => (
                <a
                  key={`${item.link}-${index}`}
                  href={item.link.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#a99b8e] transition-colors hover:text-white"
                >
                  {item.title}
                </a>
              ))}
            </div>
          </nav>
        </div>

        {/* SOCIALS */}
        {activeSocials.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-5 border-t border-[#765039]/25 pt-8">
            {activeSocials.map(({ key, label, Icon }) => (
              <a
                key={key}
                href={store?.social_medias?.[key] ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-[#a99b8e] transition-colors hover:text-[#e3a16d]"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        )}

        {/* LEGAL */}
        <div className="mt-10 border-t border-[#765039]/25 pt-8 text-xs leading-6 text-[#8e8175]">
          <p>
            RustySpoons is an unofficial community server and is not
            affiliated with or endorsed by Facepunch Studios.
          </p>
          <p className="mt-1">
            &copy; {year} RustySpoons Remastered. Store payments handled by
            Tip4Serv.
          </p>
        </div>
      </div>
    </footer>
  );
}
