export interface BookingItem {
  id: string
  guestName: string
  guestEmail: string
  topic: string
  date: string
  time: string
  timezone: string
  status: 'confirmed' | 'pending' | 'cancelled'
  website?: string
  social?: string
  intro?: string
}

export const initialBookings: BookingItem[] = [
  {
    id: 'bk-1',
    guestName: 'Riya Sharma',
    guestEmail: 'riya@edtechlabs.io',
    topic: 'AI in Education',
    date: 'Dec 15, 2026',
    time: '7:30 PM',
    timezone: 'IST',
    status: 'confirmed',
    website: 'https://edtechlabs.io',
    social: '@riyasharma',
    intro: 'Founder of EdTech Labs, building personalized AI tutors for K-12 students.',
  },
  {
    id: 'bk-2',
    guestName: 'Arjun Mehta',
    guestEmail: 'arjun@devflow.co',
    topic: 'Bootstrapping Developer Tools',
    date: 'Dec 14, 2026',
    time: '8:00 PM',
    timezone: 'IST',
    status: 'confirmed',
    website: 'https://devflow.co',
    social: '@arjunmehta',
    intro: 'Building open-source CI/CD tooling for small engineering teams.',
  },
  {
    id: 'bk-3',
    guestName: 'Sneha Roy',
    guestEmail: 'sneha@designcraft.in',
    topic: 'Design Systems at Scale',
    date: 'Dec 12, 2026',
    time: '6:30 PM',
    timezone: 'IST',
    status: 'pending',
    website: 'https://designcraft.in',
    social: '@sneharoy',
    intro: 'Staff Product Designer sharing lessons from scaling a multi-brand UI kit.',
  },
  {
    id: 'bk-4',
    guestName: 'Liam Carter',
    guestEmail: 'liam@greencloud.org',
    topic: 'Sustainable SaaS Infrastructure',
    date: 'Dec 10, 2026',
    time: '5:00 PM',
    timezone: 'IST',
    status: 'cancelled',
    website: 'https://greencloud.org',
    social: '@liamcarter',
    intro: 'Researching carbon-aware cloud scheduling.',
  },
]

export const samplePodcast = {
  slug: 'founder-stories',
  hostName: 'Surja',
  podcastName: 'Founder Stories',
  description: 'Conversations with founders, builders and dreamers.',
  website: 'https://founderstoriesin.wordpress.com',
  listeners: '150+',
  episodes: '50+',
  rating: '4.9',
  instructions:
    'Please use a quiet room and headphones. We will send a studio recording link 24 hours before our session.',
}
