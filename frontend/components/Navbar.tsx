"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname.startsWith(href);
  return (
    <header className="border-b border-gray-300 bg-white">
      <nav className="mx-auto max-w-6xl flex items-center justify-between p-4">
        {/* <Link href="/rooms" className="text-2xl font-bold">
          Workspace
        </Link> */}
        <div className="flex gap-6">
          {[
            ["/rooms", "Rooms"],
            ["/book", "Book"],
            ["/admin", "Admin"],
          ].map(([href, label]) => (
            <Link
              href={href}
              key={href}
              className={`font-medium p-3 rounded-md hover:cursor-pointer ${
                isActive(href) ? " bg-gray-600 text-white" : "text-zinc-600 hover:text-black bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {label} 
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
