
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">

      {/* HERO SECTION */}
      <section className="bg-green-50 px-6 py-20">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <div>
            <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              Welcome to EthioExam
            </span>

            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Prepare for Your
              <span className="text-green-600"> National Exams</span>
              with Confidence.
            </h1>

            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              Practice thousands of questions, take online exams,
              track your progress, and prepare for Grade 6, Grade 8,
              and Grade 12 national examinations.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/register"
                className="bg-green-600 text-white px-7 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
              >
                Get Started
              </Link>

              <Link
                href="#grades"
                className="border border-green-600 text-green-700 px-7 py-3 rounded-lg font-semibold hover:bg-green-100 transition"
              >
                Explore Grades
              </Link>
            </div>

            <div className="flex flex-wrap gap-8 mt-10">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">3</h3>
                <p className="text-gray-500 text-sm">Grade Levels</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900">24/7</h3>
                <p className="text-gray-500 text-sm">Learning Access</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900">100%</h3>
                <p className="text-gray-500 text-sm">Self-paced Practice</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-8">
            <div className="bg-green-100 rounded-2xl p-8 text-center">
              <div className="text-7xl mb-6">🎓</div>
              <h2 className="text-3xl font-bold text-green-800 mb-3">
                Your Success Starts Here
              </h2>
              <p className="text-gray-600">
                Learn, practice, improve, and achieve your academic goals.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <div className="text-3xl mb-2">📚</div>
                <p className="font-semibold text-gray-700">Study</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl text-center">
                <div className="text-3xl mb-2">🏆</div>
                <p className="font-semibold text-gray-700">Succeed</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* GRADE SELECTION SECTION */}
      <section id="grades" className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Choose Your Grade
          </h2>

          <p className="text-gray-600 max-w-2xl mx-auto">
            Select your grade level and start preparing with
            practice questions and mock examinations.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">

          <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition">
            <div className="text-4xl mb-5">📘</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900">
              Grade 6
            </h3>
            <p className="text-gray-600 mb-6">
              Build strong foundations and prepare for your Grade 6 examination.
            </p>
            <Link
              href="/exams?grade=6"
              className="text-green-600 font-semibold hover:text-green-800"
            >
              Explore Grade 6 →
            </Link>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition">
            <div className="text-4xl mb-5">📗</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900">
              Grade 8
            </h3>
            <p className="text-gray-600 mb-6">
              Improve your knowledge and prepare for your Grade 8 examination.
            </p>
            <Link
              href="/exams?grade=8"
              className="text-green-600 font-semibold hover:text-green-800"
            >
              Explore Grade 8 →
            </Link>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition">
            <div className="text-4xl mb-5">📕</div>
            <h3 className="text-2xl font-bold mb-3 text-gray-900">
              Grade 12
            </h3>
            <p className="text-gray-600 mb-6">
              Practice advanced questions and prepare for university entrance.
            </p>
            <Link
              href="/exams?grade=12"
              className="text-green-600 font-semibold hover:text-green-800"
            >
              Explore Grade 12 →
            </Link>
          </div>

        </div>
      </section>

      {/* SUBJECTS SECTION */}
      <section className="bg-white px-6 py-20">
        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Explore Subjects
            </h2>

            <p className="text-gray-600">
              Practice important subjects and improve your understanding.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">

            {[
              { name: "Mathematics", icon: "📐" },
              { name: "Physics", icon: "⚛️" },
              { name: "Chemistry", icon: "🧪" },
              { name: "Biology", icon: "🧬" },
              { name: "English", icon: "📖" },
            ].map((subject) => (
              <div
                key={subject.name}
                className="border border-gray-200 rounded-xl p-6 text-center hover:border-green-500 hover:shadow-lg transition"
              >
                <div className="text-4xl mb-3">{subject.icon}</div>
                <h3 className="font-semibold text-gray-800">
                  {subject.name}
                </h3>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose EthioExam?
          </h2>

          <p className="text-gray-600">
            Everything you need to prepare effectively for your exams.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">

          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-bold mb-3">Online Practice Exams</h3>
            <p className="text-gray-600">
              Test your knowledge using exam-style practice questions.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold mb-3">Track Your Progress</h3>
            <p className="text-gray-600">
              Understand your performance and identify areas to improve.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold mb-3">Instant Results</h3>
            <p className="text-gray-600">
              See your examination results and review your answers.
            </p>
          </div>

        </div>
      </section>

      {/* CALL TO ACTION SECTION */}
      <section className="bg-green-700 px-6 py-20 text-center">
        <div className="max-w-3xl mx-auto">

          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Start Your Examination Preparation Today!
          </h2>

          <p className="text-green-100 text-lg mb-8">
            Join EthioExam and take the next step toward academic success.
          </p>

          <Link
            href="/register"
            className="inline-block bg-white text-green-700 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
          >
            Create Your Account
          </Link>

        </div>
      </section>

    </main>
  );
}
