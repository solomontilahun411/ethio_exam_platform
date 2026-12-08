
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold text-green-700"
        >
          EthioExam
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-gray-700 hover:text-green-600">
            Home
          </Link>

          <Link href="/subjects" className="text-gray-700 hover:text-green-600">
            Subjects
          </Link>

          <Link href="/exams" className="text-gray-700 hover:text-green-600">
            Exams
          </Link>

          <Link href="/about" className="text-gray-700 hover:text-green-600">
            About
          </Link>
        </div>

        {/* Authentication Buttons */}
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-gray-700 hover:text-green-600 font-medium"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
          >
            Register
          </Link>
        </div>

      </div>
    </nav>
  );
}
