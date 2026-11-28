export interface User {
  id: number
  username: string
  email: string
  bio?: string
  avatar_url?: string
  location?: string
  skills: string[]
  interests: string[]
  created_at: string
}

export interface Tag {
  id: number
  name: string
}

export interface Event {
  id: number
  title: string
  description?: string
  short_description?: string
  event_type: 'workshop' | 'hackathon' | 'meetup' | 'college_event' | 'community' | 'online'
  date_start: string
  date_end: string
  location?: string
  venue?: string
  max_capacity: number
  current_registrations: number
  is_featured: boolean
  status: 'draft' | 'published' | 'cancelled' | 'completed'
  registration_deadline?: string
  is_team_event: boolean
  team_size_limit: number
  ai_summary?: string
  organizer: User
  tags: Tag[]
  created_at: string
}

export interface Registration {
  id: number
  user_id: number
  event_id: number
  status: 'registered' | 'waitlisted' | 'attended' | 'cancelled'
  registered_at: string
  check_in_time?: string
  qr_code?: string
  user?: User
}

export interface TeamMember {
  id: number
  user: User
  role: 'leader' | 'member'
  joined_at: string
}

export interface Team {
  id: number
  name: string
  description?: string
  event_id: number
  creator: User
  max_size: number
  members: TeamMember[]
  created_at: string
}

export interface Certificate {
  id: number
  user: User
  event: Event
  certificate_code: string
  issued_at: string
}

export interface Post {
  id: number
  title: string
  content: string
  post_type: 'discussion' | 'update' | 'question' | 'showcase'
  upvotes: number
  author: User
  event_id?: number
  created_at: string
}

export interface Comment {
  id: number
  content: string
  upvotes: number
  author: User
  post_id: number
  parent_id?: number
  created_at: string
}

export interface SearchResult {
  event_id: number
  title: string
  description?: string
  event_type: string
  score: number
  date_start?: string
  location?: string
}

export interface Project {
  id: number
  name: string
  description?: string
  language?: string
  repo_url: string
  stars: number
  forks: number
  open_issues: number
  is_beginner_friendly: boolean
  ai_summary?: string
  tags: Tag[]
  created_at: string
}
