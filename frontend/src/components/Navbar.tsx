
"use client";

import { useState } from "react";
import Link from "next/link";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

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

        {/* Desktop Navigation */}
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

        {/* Desktop Authentication */}
        <div className="hidden md:flex items-center gap-4">
          <Link href="/login" className="text-gray-700 hover:text-green-600">
            Login
          </Link>

          <Link
            href="/register"
            className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700"
          >
            Register
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-2xl text-gray-700"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden flex flex-col gap-4 px-6 pb-5">
          <Link href="/" onClick={() => setIsOpen(false)}>
            Home
          </Link>

          <Link href="/subjects" onClick={() => setIsOpen(false)}>
            Subjects
          </Link>

          <Link href="/exams" onClick={() => setIsOpen(false)}>
            Exams
          </Link>

          <Link href="/about" onClick={() => setIsOpen(false)}>
            About
          </Link>

          <hr />

          <Link href="/login" onClick={() => setIsOpen(false)}>
            Login
          </Link>

          <Link
            href="/register"
            onClick={() => setIsOpen(false)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-center"
          >
            Register
          </Link>
        </div>
      )}
    </nav>
  );
}
