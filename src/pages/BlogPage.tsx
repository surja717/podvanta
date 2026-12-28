import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Clock } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { PandaMascot } from '../components/PandaMascot'
import { Button } from '../components/ui/Button'
import { blogPosts } from '../data/blogPosts'

export function BlogPage() {
  const { slug } = useParams<{ slug: string }>()
  const post = slug ? blogPosts.find((p) => p.slug === slug) : undefined

  if (slug && post) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9FCFA] text-[#111827]">
        <Navbar />
        <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D] hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            All Articles
          </Link>

          <article className="bg-white rounded-3xl border border-[#E2EFE6] p-6 sm:p-10 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#15803D]">
              <span className="px-3 py-1 rounded-full bg-[#DCFCE7]">{post.category}</span>
              <span className="text-[#4B5563] inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {post.readTime}
              </span>
              <span className="text-[#4B5563]">{post.publishedAt}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#111827] leading-tight">
              {post.title}
            </h1>
            <p className="text-base sm:text-lg text-[#4B5563] leading-relaxed">
              {post.description}
            </p>

            <div className="pt-4 border-t border-[#E2EFE6] space-y-6">
              {post.sections.map((sec) => (
                <section key={sec.heading} className="space-y-2.5">
                  <h2 className="font-display text-xl font-bold text-[#111827]">{sec.heading}</h2>
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="text-sm sm:text-base text-[#374151] leading-relaxed">
                      {p}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            <div className="mt-8 p-6 rounded-2xl bg-[#EBF9EE] border border-[#BBF7D0] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-display font-bold text-[#111827]">
                  Ready to create your free booking page?
                </p>
                <p className="text-xs sm:text-sm text-[#4B5563]">
                  100% free · Setup in 2 minutes · No credit card required.
                </p>
              </div>
              <Link to="/auth/signup" className="shrink-0">
                <Button size="sm" className="rounded-full px-5">
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </article>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FCFA] text-[#111827]">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            Podvanta Blog
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#111827]">
            Scheduling & Booking Guides
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            Practical tips on online booking pages, timezone-friendly scheduling, and saving hours every week.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {blogPosts.map((item) => (
            <Link
              key={item.slug}
              to={`/blog/${item.slug}`}
              className="group bg-white rounded-2xl border border-[#E2EFE6] p-6 shadow-xs hover:border-[#86EFAC] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                    {item.category}
                  </span>
                  <span className="text-[#4B5563]">{item.readTime}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#111827] group-hover:text-[#15803D] transition-colors">
                  {item.title}
                </h2>
                <p className="text-sm text-[#4B5563] leading-relaxed">{item.description}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                Read article <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </main>

      <footer className="bg-[#F9FCFA] border-t border-[#E2EFE6] py-8 mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PandaMascot variant="logo" className="w-6 h-6" />
            <span className="font-display font-bold text-sm text-[#111827]">Podvanta</span>
          </div>
          <Link to="/" className="text-xs font-medium text-[#15803D] hover:underline">
            Back to Home
          </Link>
        </div>
      </footer>
    </div>
  )
}
