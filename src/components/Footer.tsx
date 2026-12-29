import Link from "next/link";
import { getSetting, type Contact } from "@/lib/settings";

export default async function Footer() {
  const contact = (await getSetting("contact")) as Contact;
  const hasContact = Object.values(contact).some(Boolean);

  return (
    <footer className="mt-16 border-t border-dx-dark/10 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <img src="/logo.png" alt="DehqonX" className="h-14 w-14 rounded-xl object-cover" />
          <p className="mt-2 text-sm text-dx-dark/70">Bo'stondan butun O'zbekistonga.</p>
        </div>
        <nav aria-label="Qo'shimcha sahifalar" className="flex flex-col gap-2 text-sm font-medium">
          <Link href="/about" className="hover:text-dx-light">Biz haqimizda</Link>
          <Link href="/contact" className="hover:text-dx-light">Aloqa</Link>
          <Link href="/terms" className="hover:text-dx-light">Foydalanish shartlari</Link>
          <Link href="/privacy" className="hover:text-dx-light">Maxfiylik siyosati</Link>
        </nav>
        <div className="space-y-1 text-sm text-dx-dark/70">
          {hasContact ? (
            <>
              {contact.phone && <p>Tel: {contact.phone}</p>}
              {contact.email && <p>Email: {contact.email}</p>}
              {contact.telegram && <p>Telegram: {contact.telegram}</p>}
              {contact.address && <p>{contact.address}</p>}
            </>
          ) : (
            <p>Aloqa ma'lumotlari hali kiritilmagan.</p>
          )}
        </div>
      </div>
    </footer>
  );
}
