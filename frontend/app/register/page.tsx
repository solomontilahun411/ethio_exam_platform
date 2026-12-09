
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";

// 1. Define validation rules
const registerSchema = z
  .object({
    full_name: z.string().min(3, "Full name must be at least 3 characters"),

    username: z.string().min(3, "Username must be at least 3 characters"),

    email: z.string().email("Please enter a valid email address"),

    password: z.string().min(8, "Password must be at least 8 characters"),

    confirm_password: z.string(),

    grade: z.enum(["6", "8", "12"], {
      message: "Please select your grade",
    }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

// 2. Create TypeScript type
type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [successMessage, setSuccessMessage] = useState("");

  // 3. Initialize React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      username: "",
      email: "",
      password: "",
      confirm_password: "",
      grade: "12",
    },
  });

  // 4. Handle form submission
  const onSubmit = async (data: RegisterFormData) => {
    setSuccessMessage("");

    // Temporary demonstration.
    // We will connect this form to Django later.
    console.log("Registration data:", data);

    setSuccessMessage(
      "Your form is valid! Backend integration comes in a later lesson."
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">

      <div className="max-w-xl mx-auto">

        {/* Heading */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Create Your Account
          </h1>

          <p className="text-gray-600 mt-3">
            Join EthioExam and start preparing for your exams.
          </p>
        </div>

        {/* Registration Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white p-6 md:p-8 rounded-2xl shadow-lg space-y-5"
        >

          {/* Full Name */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Full Name
            </label>

            <input
              {...register("full_name")}
              type="text"
              placeholder="Enter your full name"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
            />

            {errors.full_name && (
              <p className="text-red-500 text-sm mt-1">
                {errors.full_name.message}
              </p>
            )}
          </div>

          {/* Username */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Username
            </label>

            <input
              {...register("username")}
              type="text"
              placeholder="Choose a username"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
            />

            {errors.username && (
              <p className="text-red-500 text-sm mt-1">
                {errors.username.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <input
              {...register("email")}
              type="email"
              placeholder="example@email.com"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
            />

            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Password
            </label>

            <input
              {...register("password")}
              type="password"
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
            />

            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Confirm Password
            </label>

            <input
              {...register("confirm_password")}
              type="password"
              placeholder="Confirm your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
            />

            {errors.confirm_password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.confirm_password.message}
              </p>
            )}
          </div>

          {/* Grade */}
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              Select Your Grade
            </label>

            <select
              {...register("grade")}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="6">Grade 6</option>
              <option value="8">Grade 8</option>
              <option value="12">Grade 12</option>
            </select>

            {errors.grade && (
              <p className="text-red-500 text-sm mt-1">
                {errors.grade.message}
              </p>
            )}
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
              {successMessage}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </button>

          {/* Login Link */}
          <p className="text-center text-gray-600 text-sm">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-green-600 font-semibold hover:underline"
            >
              Login
            </Link>
          </p>

        </form>
      </div>
    </main>
  );
}
