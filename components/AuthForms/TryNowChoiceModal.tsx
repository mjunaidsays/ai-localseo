'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FaTimes } from 'react-icons/fa'
import { useRouter } from 'next/navigation'
import ButtonSeobot from '../ui/ButtonSeobot'
import { createClient } from '@/utils/supabase/client'

interface TryNowChoiceModalProps {
  isOpen: boolean
  onClose: () => void
}

type AuthTab = 'signup' | 'signin'

export default function TryNowChoiceModal({ isOpen, onClose }: TryNowChoiceModalProps) {
  const router = useRouter()

  // Guest (Name + Email) gate
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [guestLoading, setGuestLoading] = useState(false)

  // Account auth (email + password)
  const [authTab, setAuthTab] = useState<AuthTab>('signup')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  const [error, setError] = useState<string | null>(null)

  const canClose = useMemo(() => !guestLoading && !authLoading, [guestLoading, authLoading])

  const closeIfAllowed = () => {
    if (!canClose) return
    setError(null)
    onClose()
  }

  const handleGuestContinue = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setGuestLoading(true)

    try {
      // Save locally for greeting in /app?mode=guest
      sessionStorage.setItem('guestName', guestName.trim())
      sessionStorage.setItem('guestEmail', guestEmail.trim())

      // Save guest user to Supabase guest_users table (NOT auth.users)
      // This is non-blocking - guest mode works even if this fails
      try {
        const response = await fetch('/api/guests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: guestEmail.trim(),
            name: guestName.trim(),
          }),
        })

        if (!response.ok) {
          console.warn('Failed to save guest user to database, but continuing with guest mode')
        }
      } catch (apiError) {
        // Non-fatal - guest mode should work even if API call fails
        console.warn('Guest API call failed, but continuing:', apiError)
      }

      closeIfAllowed()
      window.location.href = '/app?mode=guest'
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not start guest session'
      setError(msg)
      setGuestLoading(false)
    }
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setAuthLoading(true)

    try {
      const supabase = createClient()
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      })

      if (signUpError) {
        const msg = signUpError.message || 'Sign up failed'

        // If the user already exists, gently redirect them to Sign in
        if (
          signUpError.name === 'AuthApiError' &&
          (signUpError['status'] === 400 ||
            msg.toLowerCase().includes('already registered') ||
            msg.toLowerCase().includes('already exists'))
        ) {
          setAuthTab('signin')
          setError(
            'An account with this email already exists. Please sign in instead. If you do not remember your password, use the password reset option.'
          )
          setAuthLoading(false)
          return
        }

        setError(msg)
        setAuthLoading(false)
        return
      }

      if (!data.session) {
        setError(
          'Please check your email to confirm your account, then return and sign in.'
        )
        setAuthLoading(false)
        return
      }

      closeIfAllowed()
      window.location.href = '/app'
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign up failed'
      setError(msg)
      setAuthLoading(false)
    }
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setAuthLoading(true)

    try {
      const supabase = createClient()
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (signInError) {
        setError(signInError.message)
        setAuthLoading(false)
        return
      }

      if (!data.session) {
        setError('Sign in succeeded but no session was created. Please try again.')
        setAuthLoading(false)
        return
      }

      closeIfAllowed()
      router.push('/app')
      router.refresh()
      window.location.href = '/app'
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign in failed'
      setError(msg)
      setAuthLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeIfAllowed}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gray-950 border border-gray-800 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-800">
                <div>
                  <h2 className="text-xl font-bold text-white">Get Started</h2>
                  <p className="text-gray-400 text-sm mt-1">
                    Choose guest mode or create an account to save progress
                  </p>
                </div>
                <button
                  onClick={closeIfAllowed}
                  className="text-gray-400 hover:text-white transition-colors"
                  aria-label="Close"
                  disabled={!canClose}
                >
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6">
                {error && (
                  <div className="mb-6 bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left: Guest */}
                  <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                    <h3 className="text-white font-semibold text-lg mb-1">Try the product now</h3>
                    <p className="text-gray-400 text-sm mb-4">
                      By clicking here, you can test the product right away but progress won&apos;t be
                      saved.
                    </p>

                    <form onSubmit={handleGuestContinue} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          required
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                          placeholder="Enter your name"
                          disabled={guestLoading || authLoading}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                        <input
                          type="email"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          required
                          className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                          placeholder="Enter your email"
                          disabled={guestLoading || authLoading}
                        />
                      </div>

                      <ButtonSeobot
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full"
                        disabled={guestLoading || authLoading}
                      >
                        {guestLoading ? 'Loading...' : 'Try now'}
                      </ButtonSeobot>
                    </form>
                  </div>

                  {/* Right: Account */}
                  <div className="bg-gray-900/40 border border-gray-800 rounded-xl p-5">
                    <h3 className="text-white font-semibold text-lg mb-1">Register now</h3>
                    <p className="text-gray-400 text-sm mb-4">
                      Sign in or create an account to save your progress and history.
                    </p>

                    {/* Tabs */}
                    <div className="flex items-center gap-2 mb-4">
                      <button
                        type="button"
                        onClick={() => setAuthTab('signup')}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                          authTab === 'signup'
                            ? 'bg-primary-green/10 text-primary-green border-primary-green/30'
                            : 'bg-transparent text-gray-300 border-gray-800 hover:bg-gray-800/30'
                        }`}
                        disabled={authLoading || guestLoading}
                      >
                        Sign up
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthTab('signin')}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                          authTab === 'signin'
                            ? 'bg-primary-green/10 text-primary-green border-primary-green/30'
                            : 'bg-transparent text-gray-300 border-gray-800 hover:bg-gray-800/30'
                        }`}
                        disabled={authLoading || guestLoading}
                      >
                        Sign in
                      </button>
                    </div>

                    {/* Forms */}
                    {authTab === 'signup' ? (
                      <form onSubmit={handleSignUp} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Full name
                          </label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                            placeholder="Enter your full name"
                            disabled={authLoading || guestLoading}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                            placeholder="Enter your email"
                            disabled={authLoading || guestLoading}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Password
                          </label>
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                            placeholder="Create a password"
                            disabled={authLoading || guestLoading}
                          />
                        </div>

                        <ButtonSeobot
                          type="submit"
                          variant="primary"
                          size="lg"
                          className="w-full"
                          disabled={authLoading || guestLoading}
                        >
                          {authLoading ? 'Loading...' : 'Create account'}
                        </ButtonSeobot>
                      </form>
                    ) : (
                      <form onSubmit={handleSignIn} className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                            placeholder="Enter your email"
                            disabled={authLoading || guestLoading}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Password
                          </label>
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-gray-900 border border-gray-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-green"
                            placeholder="Enter your password"
                            disabled={authLoading || guestLoading}
                          />
                        </div>

                        <ButtonSeobot
                          type="submit"
                          variant="primary"
                          size="lg"
                          className="w-full"
                          disabled={authLoading || guestLoading}
                        >
                          {authLoading ? 'Loading...' : 'Sign in'}
                        </ButtonSeobot>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
