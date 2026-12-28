export interface BlogPost {
  slug: string
  title: string
  description: string
  category: string
  readTime: string
  publishedAt: string
  sections: Array<{
    heading: string
    paragraphs: string[]
  }>
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'free-calendly-alternative',
    title: 'Best 100% Free Calendly Alternative in 2026 (No Paid Tiers)',
    description:
      'Looking for a free Calendly alternative with custom booking pages, timezone conversion, and approval controls? See why creators, freelancers, and hosts choose Podvanta.',
    category: 'Comparisons',
    readTime: '4 min read',
    publishedAt: 'Dec 28, 2026',
    sections: [
      {
        heading: 'Why people search for a free Calendly alternative',
        paragraphs: [
          'Most scheduling tools start free, then lock essential features—like multiple availability windows, custom intake questions, or clean branding—behind monthly subscriptions.',
          'If you are a freelancer, consultant, coach, or podcast host, paying $10–$15/month just to let people pick a time on your calendar adds up fast.',
        ],
      },
      {
        heading: 'What you get with Podvanta for $0',
        paragraphs: [
          'Podvanta is 100% free for everyone—no trials, no credit card required, and no hidden paywalls.',
          'You get a personal booking page (podvanta.xyz/book/your-name), multiple availability intervals per day, automatic UTC-to-local timezone conversion, custom intake questions, and one-click booking approval.',
        ],
      },
      {
        heading: 'Who Podvanta is built for',
        paragraphs: [
          'Whether you are scheduling client discovery calls, coaching sessions, or podcast guest interviews, your invitees never need to create an account. They simply pick a slot and book.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-create-a-booking-page',
    title: 'How to Create a Free Custom Booking Page in 2 Minutes',
    description:
      'Step-by-step guide to launching your own online booking page with custom availability, buffer times, and automatic timezone sync.',
    category: 'Guides',
    readTime: '3 min read',
    publishedAt: 'Dec 28, 2026',
    sections: [
      {
        heading: 'Step 1: Set up your booking profile',
        paragraphs: [
          'Sign up on Podvanta in seconds, add your name, upload your profile photo, and pick a clean custom URL slug like podvanta.xyz/book/your-name.',
        ],
      },
      {
        heading: 'Step 2: Configure your weekly availability',
        paragraphs: [
          'Add one or multiple time intervals for each weekday (for example, 09:00–12:00 and 15:00–17:00), choose your session duration (30, 45, or 60 minutes), and set buffer times so you never get back-to-back burnout.',
        ],
      },
      {
        heading: 'Step 3: Share one link everywhere',
        paragraphs: [
          'Drop your Podvanta link in your email signature, X/Twitter bio, LinkedIn profile, or website. Every invitee sees slots in their own local timezone.',
        ],
      },
    ],
  },
  {
    slug: 'podcast-guest-booking-guide',
    title: 'How to Book Podcast Guests Without Back-and-Forth Emails',
    description:
      'Stop losing great podcast guests to 6-email scheduling threads. Learn how a dedicated guest booking page saves hours every week.',
    category: 'Podcasting',
    readTime: '4 min read',
    publishedAt: 'Dec 28, 2026',
    sections: [
      {
        heading: 'The hidden cost of manual guest scheduling',
        paragraphs: [
          'Coordinating timezones, collecting episode topics, and asking for a guest bio over email creates friction—and busy founders or creators often drop off before recording.',
        ],
      },
      {
        heading: 'Collect topic, bio, and links upfront',
        paragraphs: [
          'With Podvanta, guests pick an open slot in their timezone and immediately submit their topic of discussion, short introduction, website, and social handle in one step.',
        ],
      },
      {
        heading: 'Stay in control with host approval',
        paragraphs: [
          'Enable host approval so new guest requests land in Pending until you review and confirm them with one click.',
        ],
      },
    ],
  },
  {
    slug: 'scheduling-page-for-freelancers-consultants',
    title: 'The Best Free Scheduling Page for Freelancers & Consultants',
    description:
      'Book client discovery calls and strategy consultations effortlessly with a clean, professional booking link.',
    category: 'Freelancers',
    readTime: '3 min read',
    publishedAt: 'Dec 28, 2026',
    sections: [
      {
        heading: 'First impressions matter with clients',
        paragraphs: [
          'Sending a clean, branded booking page with your photo, bio, and clear instructions immediately builds trust before the first call even starts.',
        ],
      },
      {
        heading: 'Protect your deep work hours',
        paragraphs: [
          'Use Podvanta’s minimum booking notice (12, 24, or 48 hours) and buffer times between meetings so your calendar stays organized and predictable.',
        ],
      },
    ],
  },
  {
    slug: 'online-booking-page-for-coaches-tutors',
    title: 'How Coaches & Tutors Can Automate 1-on-1 Session Bookings for Free',
    description:
      'Let students and coaching clients book 1-on-1 sessions across any timezone without creating an account.',
    category: 'Coaching',
    readTime: '3 min read',
    publishedAt: 'Dec 28, 2026',
    sections: [
      {
        heading: 'Eliminate timezone confusion with global students',
        paragraphs: [
          'Podvanta stores your availability in your timezone and automatically converts every open slot to your student’s local timezone.',
        ],
      },
      {
        heading: 'Zero friction for students',
        paragraphs: [
          'Students don’t need to download an app or create an account. They just open your link, pick a time, and confirm.',
        ],
      },
    ],
  },
]
