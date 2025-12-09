'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Layout from '@/components/layout/Layout'
import { useAuth } from '@/contexts/AuthContext'
import { signIn } from 'next-auth/react'
import { useSiteSettings } from '@/contexts/SiteSettingsContext'
import { buildBackgroundStyle } from '@/lib/backgroundStyle'

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, user, loading: authLoading } = useAuth()
  const { getSetting } = useSiteSettings()
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const logoUrl = getSetting('logo_url', '/assets/images/resources/logo-1.png')
  const authBackground = getSetting('background_auth_section', 'radial-gradient(1200px 500px at 10% 10%, rgba(99,102,241,.15), transparent), radial-gradient(1000px 400px at 90% 10%, rgba(236,72,153,.15), transparent), linear-gradient(180deg, #0b0d17 0%, #0b0d17 100%)')
  const authBackgroundStyle = buildBackgroundStyle(authBackground)

  // Redirect if user is already logged in
  useEffect(() => {
    if (!authLoading && user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <Layout breadcrumbTitle="Register">
        <section className="auth-section" style={authBackgroundStyle}>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-xl-5 col-lg-7">
                <div className="auth-card">
                  <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-white">Checking authentication...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Layout>
    )
  }

  // Don't render register form if user is already authenticated
  if (user) {
    return null
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    try {
      // Call API to register user
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          role: 'user'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      if (data.success) {
        // Create participant record
        const participantResponse = await fetch('/api/participants', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: data.userId,
            first_name: formData.name.split(' ')[0] || formData.name,
            last_name: formData.name.split(' ').slice(1).join(' ') || '',
            phone: formData.phone,
            address: '',
            city: '',
            postal_code: '',
            date_of_birth: null,
            gender: '',
            emergency_contact: '',
            emergency_phone: '',
            dietary_restrictions: '',
            special_needs: ''
          })
        })

        // Mock user data for login (since we don't have password in response)
        const userData = {
          id: data.userId,
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          role: 'user'
        }
        
        login(userData)
        router.push('/')
      } else {
        throw new Error(data.error || 'Registration failed')
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSocialLogin = async (provider) => {
    setLoading(true)
    setError('')
    try {
      await signIn(provider, { callbackUrl: '/' })
    } catch (err) {
      setError('Social login failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <Layout breadcrumbTitle="Register">
      <section className="auth-section">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-xl-5 col-lg-7">
              <div className="auth-card">
                <div className="text-center mb-4">
                  <img src={logoUrl} alt="EventFlow" className="auth-logo" />
                  <h2 className="auth-title">Create your account</h2>
                  <p className="auth-subtitle">Join the community and start exploring events</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                  {error && (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  )}

                  <div className="input-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      placeholder="Your name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      required
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      placeholder="0812-3456-7890"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="input-group">
                    <label htmlFor="password">Password</label>
                    <div className="password-field">
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Create a password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                      />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowPassword(v => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <i className={`fa ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <div className="password-field">
                      <input
                        id="confirmPassword"
                        type={showConfirm ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Re-enter your password"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                      />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowConfirm(v => !v)}
                        aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        <i className={`fa ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="thm-btn w-100 auth-submit"
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
                    <span className="icon-arrow-right"></span>
                  </button>
                </form>

                <div className="divider"><span>or continue with</span></div>

                <div className="social-login bottom">
                  <button type="button" className="social-btn google" onClick={() => handleSocialLogin('google')} disabled={loading} title="Sign up with Google">
                    <i className="fab fa-google"></i>
                  </button>
                  <button type="button" className="social-btn facebook" onClick={() => handleSocialLogin('facebook')} disabled={loading} title="Sign up with Facebook">
                    <i className="fab fa-facebook-f"></i>
                  </button>
                  <button type="button" className="social-btn github" onClick={() => handleSocialLogin('github')} disabled={loading} title="Sign up with GitHub">
                    <i className="fab fa-github"></i>
                  </button>
                </div>

                <div className="text-center mt-4">
                  <p>
                    Already have an account? <Link href="/login" className="text-primary">Login here</Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <style jsx>{`
        .auth-section {
          position: relative;
          padding: 80px 0;
          background: radial-gradient(1200px 500px at 10% 10%, rgba(99,102,241,.15), transparent),
                      radial-gradient(1000px 400px at 90% 10%, rgba(236,72,153,.15), transparent),
                      linear-gradient(180deg, #0b0d17 0%, #0b0d17 100%);
        }
        .auth-card {
          background: rgba(255,255,255,0.06);
          backdrop-filter: saturate(180%) blur(10px);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 20px;
          padding: 32px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.25);
        }
        .auth-logo { height: 42px; opacity: .95; }
        .auth-title { margin-top: 14px; color: #fff; font-size: 28px; }
        .auth-subtitle { color: rgba(255,255,255,.7); margin: 4px 0 0; }
        .social-login { 
          display: flex; 
          justify-content: center; 
          gap: 12px; 
        }
        .social-login.bottom { margin-top: 18px; }
        .social-btn { 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          width: 50px; 
          height: 50px; 
          border-radius: 12px; 
          border: 1px solid rgba(255,255,255,0.2); 
          color: #fff; 
          background: rgba(255,255,255,0.04); 
          transition: transform .06s ease, background .2s ease; 
        }
        .social-btn:hover { transform: translateY(-1px); background: rgba(255,255,255,0.08); }
        .social-btn i { font-size: 18px; }
        .social-btn.google { border-color: rgba(234,67,53,.5); }
        .social-btn.facebook { border-color: rgba(24,119,242,.5); }
        .social-btn.github { border-color: rgba(255,255,255,.35); }
        .divider { position: relative; text-align: center; margin: 18px 0; color: rgba(255,255,255,.6); }
        .divider:before, .divider:after { content: ''; position: absolute; top: 50%; width: 40%; height: 1px; background: rgba(255,255,255,.15); }
        .divider:before { left: 0; }
        .divider:after { right: 0; }
        .divider span { padding: 0 10px; font-size: 13px; }
        .auth-form .input-group { margin-bottom: 14px; }
        .auth-form label { display: block; color: rgba(255,255,255,.8); margin-bottom: 6px; font-size: 14px; }
        .auth-form input { 
          width: 100%; 
          padding: 12px 14px; 
          border-radius: 12px !important; 
          border: 1px solid rgba(255,255,255,.2); 
          background: rgba(0,0,0,.25); 
          color: #fff; 
          outline: none; 
          transition: border-color .2s, box-shadow .2s; 
          -webkit-border-radius: 12px;
          -moz-border-radius: 12px;
        }
        .auth-form input:focus { border-color: rgba(96,165,250,.8); box-shadow: 0 0 0 3px rgba(96,165,250,.25); }
        .auth-form input::placeholder { color: rgba(255,255,255,.5); }
        .password-field { 
          position: relative; 
          display: block;
          width: 100%;
        }
        .password-field input { 
          padding-right: 44px; 
          width: 100%;
          display: block;
          border-radius: 12px !important;
          -webkit-border-radius: 12px;
          -moz-border-radius: 12px;
        }
        .toggle-password { position: absolute; top: 50%; right: 10px; transform: translateY(-50%); border: 0; background: transparent; color: rgba(255,255,255,.85); font-size: 16px; cursor: pointer; padding: 6px; line-height: 1; border-radius: 6px; }
        .toggle-password:focus { outline: none; box-shadow: 0 0 0 3px rgba(96,165,250,.25); }
        .auth-submit { 
          margin-top: 4px; 
          border-radius: 12px; 
          padding: 14px 20px; 
          font-size: 16px;
          font-weight: 600;
          background: linear-gradient(135deg, #6366f1 0%, #ec4899 100%);
          border: none;
          color: white;
          transition: all 0.3s ease;
        }
        .auth-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(99, 102, 241, 0.3);
        }
        .auth-submit:disabled {
          opacity: 0.7;
          transform: none;
          box-shadow: none;
        }
        @media (max-width: 575px) { 
          .auth-card { padding: 24px; } 
          .social-login {
            gap: 8px;
          }
          .social-btn {
            width: 45px;
            height: 45px;
          }
        }
      `}</style>
    </Layout>
  )
}
