import { useState } from 'react'
import { AuthContext } from './AuthContextValue.js'

// Development-only account boundary. Replace this with Supabase Auth or Firebase Authentication
// before using real accounts, subscriptions, or personal data.
const INITIAL_USER = { id: 'demo-user', name: 'Constitution learner', email: 'demo@samvidhan.local', plan: 'free' }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(INITIAL_USER)
  const isPremium = user?.plan === 'premium'
  const upgradeToPremium = () => setUser((current) => ({ ...current, plan: 'premium' }))
  return <AuthContext.Provider value={{ user, isPremium, upgradeToPremium }}>{children}</AuthContext.Provider>
}

