import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { Code2, Search, Users, Cpu, LogOut, User } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-gray-900 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-green-400 font-bold text-xl">
        <Code2 size={24} />
        EventSphere
      </Link>

      <div className="flex items-center gap-6 text-sm text-gray-300">
        <Link to="/projects" className="flex items-center gap-1 hover:text-green-400 transition-colors">
          <Search size={16} /> Discover
        </Link>
        <Link to="/community" className="flex items-center gap-1 hover:text-green-400 transition-colors">
          <Users size={16} /> Community
        </Link>
        <Link to="/ai-search" className="flex items-center gap-1 hover:text-green-400 transition-colors">
          <Cpu size={16} /> AI Search
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <Link to={`/profile/${user.username}`} className="flex items-center gap-1 hover:text-green-400">
              <User size={16} /> {user.username}
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-1 hover:text-red-400 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="flex gap-3">
            <Link to="/login" className="hover:text-green-400">Login</Link>
            <Link to="/register" className="bg-green-500 text-black px-3 py-1 rounded hover:bg-green-400 font-medium">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}
