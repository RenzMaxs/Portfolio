/*
  What this file does:
  The CONTACT section. There is no contact form, because this website has no back-end.
  Instead it gives your phone number and your address with these buttons:
    - Call           = a "tel:" link. On a phone it starts the call.
    - Copy number    = copies the number to the clipboard (Clipboard API).
    - Open in Maps   = a normal Google Maps search link built from your address (no key needed).
    - Copy address   = copies the address to the clipboard.
  There is also an empty "Socials" slot for you to fill later.
  Your phone number and address are in content.ts (contact). While they are still placeholders like
  [ADD YOUR PHONE NUMBER], the buttons are switched off so nobody gets a broken link.

  Tailwind classes used here:
    md:grid-cols-2 = two columns from the "md" screen size up
    md:col-span-2  = this card uses both columns
    mt-auto        = push this box to the bottom of its card (so the buttons line up)
    break-words    = a very long word may break to the next line
*/

import type { ReactNode } from "react";
import CopyButton from "../components/CopyButton";
import Reveal from "../components/Reveal";
import { MapPinIcon, PhoneIcon, ExternalLinkIcon } from "../components/icons";
import { outlineButton, primaryButton } from "../components/buttonClasses";
import { content } from "../data/content";
import { isPlaceholder } from "../lib/isPlaceholder";

interface ContactCardProps {
  icon: ReactNode; // the small picture next to the title
  label: string; // for example "Phone"
  value: string; // the text to show
  ready: boolean; // false while the value is still a placeholder
  children: ReactNode; // the buttons
}

function ContactCard({ icon, label, value, ready, children }: ContactCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-none rounded-br-3xl border border-t-4 border-line border-t-accent bg-panel p-6">
      <div className="flex items-center gap-3 text-accent">
        {icon}
        <h3 className="text-3xl text-ink">{label}</h3>
      </div>
      <p className={`text-lg break-words ${ready ? "text-ink" : "text-muted italic"}`}>{value}</p>
      {!ready && <p className="text-sm text-muted">Not added yet. Edit it in src/data/content.ts (contact).</p>}
      <div className="mt-auto flex flex-wrap gap-3">{children}</div>
    </div>
  );
}

export default function Contact() {
  const { phone, address, socials } = content.contact;

  const phoneReady = !isPlaceholder(phone);
  const addressReady = !isPlaceholder(address);

  // tel: links need only digits and a "+". .replace removes spaces, dashes and brackets.
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  // This is the official Google Maps search link. encodeURIComponent makes the address safe to put in a link.
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 border-t border-line px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 id="contact-title" className="text-5xl sm:text-6xl">
            Contact
          </h2>
          <p className="mt-3 max-w-xl text-muted">Use the buttons to call me, copy my details, or find me on the map.</p>
        </Reveal>

        <Reveal delayMs={150} className="mt-10">
          <div className="grid gap-6 md:grid-cols-2">
            <ContactCard icon={<PhoneIcon className="size-8" />} label="Phone" value={phone} ready={phoneReady}>
              {phoneReady ? (
                <a href={telHref} className={primaryButton}>
                  <PhoneIcon className="size-5" />
                  Call
                </a>
              ) : (
                <button type="button" disabled className={primaryButton}>
                  <PhoneIcon className="size-5" />
                  Call
                </button>
              )}
              <CopyButton text={phone} label="Copy number" disabled={!phoneReady} />
            </ContactCard>

            <ContactCard icon={<MapPinIcon className="size-8" />} label="Address" value={address} ready={addressReady}>
              {addressReady ? (
                <a href={mapsHref} target="_blank" rel="noopener noreferrer" className={primaryButton}>
                  <MapPinIcon className="size-5" />
                  Open in Maps
                </a>
              ) : (
                <button type="button" disabled className={primaryButton}>
                  <MapPinIcon className="size-5" />
                  Open in Maps
                </button>
              )}
              <CopyButton text={address} label="Copy address" disabled={!addressReady} />
            </ContactCard>

            {/* The Socials slot. It is empty until you add links in content.ts (contact > socials). */}
            <div className="rounded-none rounded-br-3xl border border-t-4 border-line border-t-accent bg-panel p-6 md:col-span-2">
              <h3 className="text-3xl">Socials</h3>
              {socials.length === 0 ? (
                <p className="mt-4 border border-dashed border-line p-4 text-muted">
                  This slot is empty. Add your links in src/data/content.ts (contact, socials).
                </p>
              ) : (
                <ul className="mt-4 flex flex-wrap gap-3">
                  {socials.map((social) => (
                    <li key={social.url}>
                      <a href={social.url} target="_blank" rel="noopener noreferrer" className={outlineButton}>
                        <ExternalLinkIcon className="size-5" />
                        {social.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
