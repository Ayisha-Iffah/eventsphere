import { NavLink } from 'react-router-dom'
import { CalendarDays, Home, Compass, BookMarked, Users, Cpu, MessageSquare, Calendar, User, Plus, LayoutGrid, FolderGit2 } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const navItems = [
  { to: '/',          icon: Home,          label: 'Home',       end: true },
  { to: '/events',    icon: Compass,       label: 'Discover',   end: false },
  { to: '/my-events', icon: BookMarked,    label: 'My Events',  end: false },
  { to: '/projects',  icon: FolderGit2,    label: 'Projects',   end: false },
  { to: '/community', icon: Users,         label: 'Community',  end: false },
  { to: '/ai-search', icon: Cpu,           label: 'AI Search',  end: false },
  { to: '/messages',  icon: MessageSquare, label: 'Messages',   end: false },
  { to: '/calendar',  icon: Calendar,      label: 'Calendar',   end: false },
  { to: '/profile',   icon: User,          label: 'My Profile', end: false },
]

export default function Sidebar() {
  const { user } = useAuthStore()

  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <CalendarDays size={17} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-sm">EventSphere</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
        {user && (
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <LayoutGrid size={17} />
            Dashboard
          </NavLink>
        )}
      </nav>

      <div className="px-3 py-4 border-t border-gray-100">
        <NavLink
          to="/events/create"
          className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={15} /> Create Event
        </NavLink>
      </div>
    </aside>
  )
}
