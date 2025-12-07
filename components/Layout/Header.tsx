import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-gray-900 text-white shadow-lg">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold">
            Crypto Trading
          </Link>
          <div className="flex gap-6">
            <Link href="/" className="hover:text-blue-400 transition">
              Dashboard
            </Link>
            <Link href="/trading" className="hover:text-blue-400 transition">
              Trading
            </Link>
            <Link href="/history" className="hover:text-blue-400 transition">
              History
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}



