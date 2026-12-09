
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">

      <div className="max-w-7xl mx-auto px-6 py-14">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <h2 className="text-2xl font-bold text-green-400 mb-4">
              EthioExam
            </h2>

            <p className="text-gray-400 leading-relaxed">
              Your trusted platform for preparing for Ethiopian
              national examinations. Learn, practice, and succeed.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Quick Links
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/" className="hover:text-green-400">
                  Home
                </Link>
              </li>

              <li>
                <Link href="/subjects" className="hover:text-green-400">
                  Subjects
                </Link>
              </li>

              <li>
                <Link href="/exams" className="hover:text-green-400">
                  Exams
                </Link>
              </li>

              <li>
                <Link href="/about" className="hover:text-green-400">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Examination Grades */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Examination Grades
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/exams?grade=6" className="hover:text-green-400">
                  Grade 6
                </Link>
              </li>

              <li>
                <Link href="/exams?grade=8" className="hover:text-green-400">
                  Grade 8
                </Link>
              </li>

              <li>
                <Link href="/exams?grade=12" className="hover:text-green-400">
                  Grade 12
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-lg font-semibold mb-4">
              Your Account
            </h3>

            <ul className="space-y-3 text-gray-400">
              <li>
                <Link href="/login" className="hover:text-green-400">
                  Login
                </Link>
              </li>

              <li>
                <Link href="/register" className="hover:text-green-400">
                  Register
                </Link>
              </li>

              <li>
                <Link href="/profile" className="hover:text-green-400">
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 mt-12 pt-6">

          <div className="flex flex-col md:flex-row justify-between items-center gap-4">

            <p className="text-gray-400 text-sm text-center">
              © {new Date().getFullYear()} EthioExam. All rights reserved.
            </p>

            <p className="text-gray-400 text-sm">
              Made for Ethiopian students 🇪🇹
            </p>

          </div>

        </div>

      </div>

    </footer>
  );
}
