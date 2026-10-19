import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../hooks/useApi'
import toast from 'react-hot-toast'
import { CalendarDays } from 'lucide-react'

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', bio: '', location: '', skills: '', interests: '',
  })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        interests: form.interests.split(',').map(s => s.trim()).filter(Boolean),
      }
      await api.post('/auth/register', payload)
      const fd = new FormData()
      fd.append('username', form.email)
      fd.append('password', form.password)
      const { data } = await api.post('/auth/login', fd)
      const me = await api.get('/auth/me', { headers: { Authorization: `Bearer ${data.access_token}` } })
      setAuth(me.data, data.access_token)
      toast.success('Account created!')
      navigate('/')
    } catch (err: unknown) {
      const message = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
        : undefined
      toast.error(message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F3F4F8] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
            <CalendarDays size={20} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">EventSphere</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
          <h1 className="text-xl font-bold text-gray-900 mb-1">Create your account</h1>
          <p className="text-gray-500 text-sm mb-6">Join the EventSphere community</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: 'Username', key: 'username', type: 'text', placeholder: 'johndoe', required: true },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'you@example.com', required: true },
              { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••', required: true },
              { label: 'Location', key: 'location', type: 'text', placeholder: 'Bangalore, India', required: false },
            ].map(({ label, key, type, placeholder, required }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {label} {!required && <span className="text-gray-400 font-normal">(optional)</span>}
                </label>
                <input
                  type={type}
                  value={form[key as keyof typeof form]}
                  onChange={update(key as keyof typeof form)}
                  required={required}
                  placeholder={placeholder}
                  className="w-full border border-gray-200 bg-gray-50 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skills <span className="text-gray-400 font-normal">(comma-separated, optional)</span>
              </label>
              <input
                type="text"
                value={form.skills}
                onChange={update('skills')}
                placeholder="e.g. Python, React, Machine Learning"
                className="w-full border border-gray-200 bg-gray-50 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interests <span className="text-gray-400 font-normal">(comma-separated, optional)</span>
              </label>
              <input
                type="text"
                value={form.interests}
                onChange={update('interests')}
                placeholder="e.g. Web Development, AI, Open Source"
                className="w-full border border-gray-200 bg-gray-50 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bio <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={form.bio}
                onChange={update('bio')}
                rows={2}
                placeholder="Tell the community about yourself..."
                className="w-full border border-gray-200 bg-gray-50 text-gray-900 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 focus:bg-white transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-5">
            Already a member?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
