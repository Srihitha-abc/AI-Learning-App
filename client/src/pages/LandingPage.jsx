import { Link } from 'react-router-dom';
import { BookOpen, Brain, Code2, FileText, Layers, ClipboardCheck, BarChart3, Trophy, MessageSquare, Zap, Target, ArrowRight, CheckCircle2, Star } from 'lucide-react';

const features = [
  { icon: MessageSquare, title: 'AI Tutor', desc: 'Get instant, personalized explanations and step-by-step guidance on any topic.', color: 'bg-blue-50 text-blue-600' },
  { icon: Brain, title: 'Adaptive Quizzes', desc: 'AI-generated quizzes that adapt to your skill level for optimal learning.', color: 'bg-purple-50 text-purple-600' },
  { icon: FileText, title: 'Document Learning', desc: 'Upload PDFs and notes, then get AI summaries, key points, and quizzes.', color: 'bg-green-50 text-green-600' },
  { icon: Layers, title: 'Smart Flashcards', desc: 'AI-generated flashcards with spaced repetition for efficient memorization.', color: 'bg-orange-50 text-orange-600' },
  { icon: Code2, title: 'Coding Lab', desc: 'Write, run, and debug code with an AI-powered coding tutor by your side.', color: 'bg-cyan-50 text-cyan-600' },
  { icon: ClipboardCheck, title: 'Mock Tests', desc: 'Simulate real exam conditions with timed tests and detailed performance analysis.', color: 'bg-red-50 text-red-600' },
  { icon: BarChart3, title: 'Progress Analytics', desc: 'Track your learning journey with detailed charts, strengths, and weak areas.', color: 'bg-indigo-50 text-indigo-600' },
  { icon: Trophy, title: 'Gamification', desc: 'Earn XP, unlock achievements, and climb the leaderboard as you learn.', color: 'bg-yellow-50 text-yellow-600' },
];

const steps = [
  { num: '01', title: 'Create Account', desc: 'Sign up in seconds and set your learning goals.' },
  { num: '02', title: 'Choose Your Path', desc: 'Pick subjects, topics, or upload your study materials.' },
  { num: '03', title: 'Learn with AI', desc: 'Get personalized tutoring, quizzes, and practice sessions.' },
  { num: '04', title: 'Track Progress', desc: 'Monitor your growth with analytics and earn achievements.' },
];

const stats = [
  { value: '10K+', label: 'Active Learners' },
  { value: '50K+', label: 'Questions Solved' },
  { value: '95%', label: 'Improvement Rate' },
  { value: '24/7', label: 'AI Availability' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">LearnAI</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">How It Works</a>
              <a href="#about" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">About</a>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </div>
            <Link to="/register" className="md:hidden btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary-50 text-primary-700 px-4 py-1.5 rounded-full text-sm font-medium mb-8">
            <Zap className="w-4 h-4" />
            AI-Powered Learning Platform
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
            Learn Smarter.<br />
            <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">Practice Better.</span><br />
            Grow Faster.
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Your personal AI learning companion that combines intelligent tutoring, adaptive practice,
            and comprehensive analytics to accelerate your academic growth.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-3 flex items-center gap-2">
              Start Learning for Free <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#features" className="btn-secondary text-base px-8 py-3">
              Explore Features
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Everything You Need to Excel</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Eight powerful AI-driven modules designed to transform how you learn and retain knowledge.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="card-hover p-6 group">
                <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Get started in four simple steps and begin your AI-powered learning journey.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="text-center relative">
                <div className="w-14 h-14 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-lg font-bold mx-auto mb-5">
                  {step.num}
                </div>
                {i < 3 && <div className="hidden lg:block absolute top-7 left-[60%] w-[80%] border-t-2 border-dashed border-gray-300" />}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Built for Serious Learners</h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                LearnAI combines cutting-edge AI technology with proven learning science to create
                a personalized educational experience. Our platform adapts to your strengths and
                weaknesses, ensuring you spend time on what matters most.
              </p>
              <div className="space-y-4">
                {['Personalized AI tutoring available 24/7', 'Adaptive difficulty that grows with you', 'Comprehensive analytics to track progress', 'Gamified experience to keep you motivated'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent-500 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-primary-50 to-accent-50 rounded-3xl p-8 lg:p-12">
              <div className="grid grid-cols-2 gap-4">
                {features.slice(0, 4).map((f, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 shadow-sm">
                    <f.icon className="w-6 h-6 text-primary-600 mb-2" />
                    <p className="text-sm font-medium text-gray-900">{f.title}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 bg-white rounded-xl p-4 shadow-sm flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['A', 'B', 'C', 'D'].map((l, i) => (
                    <div key={i} className="w-8 h-8 bg-primary-100 rounded-full border-2 border-white flex items-center justify-center text-xs font-semibold text-primary-700">
                      {l}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-600"><span className="font-semibold text-gray-900">10,000+</span> students are learning right now</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Transform Your Learning?</h2>
          <p className="text-lg text-primary-100 mb-8">Join thousands of students using AI to learn smarter and achieve better results.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-primary-50 transition-colors">
            Start Learning for Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white">LearnAI</span>
          </div>
          <p className="text-sm">&copy; 2024 LearnAI. All rights reserved.</p>
          <div className="flex items-center gap-6 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
