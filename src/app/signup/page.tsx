'use client';

import React, { useState, FormEvent, useEffect } from 'react';
import SocialLoginButton from '@/components/SocialLoginButton';
import BenefitItem from '@/components/BenefitItem';
import { PremiumBadge } from '@/components/ui/badges';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/components/language-context';
import Link from 'next/link';
import { FilezenLogo } from '@/components/filezen-logo';
import { useAlertModal } from '@/components/alert-modal';
import { Eye, EyeOff } from 'lucide-react';

interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
}

const SignupPage: React.FC = () => {
  const { t } = useLanguage();
  const { showAlert, AlertModalComponent } = useAlertModal();
  const [formData, setFormData] = useState<RegisterForm>({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Get returnUrl from query params (for redirect after signup)
  const [returnUrl, setReturnUrl] = useState<string>('/');
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const url = params.get('returnUrl') || params.get('callbackUrl') || '/';
      setReturnUrl(url);
    }
  }, []);

  const socialLoginProviders = [
    {
      name: 'Google',
      color: '#4285F4',
      url: 'https://accounts.google.com/o/oauth2/auth'
    },
    {
      name: 'Facebook',
      color: '#3B5998',
      url: 'https://www.facebook.com/v2.8/dialog/oauth'
    },
    {
      name: 'Microsoft',
      color: '#00A4EF',
      url: 'https://login.microsoftonline.com/common/oauth2/authorize'
    }
  ];

  const benefits = [
    'Unlimited downloads',
    'Edit and delete text on PDFs',
    'Strong compression',
    'Recognize text with OCR',
    'Share documents',
    'Cloud storage',
    'AI tools',
    'And more...'
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      showAlert('Passwords do not match', 'error');
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Registration successful - auto login (iLovePDF style)
        console.log('[Signup] Registration successful:', result);
        
        // Note: HttpOnly cookies cannot be read by JavaScript
        // But they are automatically sent with fetch requests
        // Test API call to verify cookie is set
        setTimeout(async () => {
          try {
            const testRes = await fetch('/api/auth/me', { credentials: 'include' });
            const testData = await testRes.json();
            if (testData.success && testData.data?.user) {
              console.log('[Signup] ✅ Cookie verified - user authenticated:', testData.data.user.email);
            } else {
              console.warn('[Signup] ⚠️ Cookie may not be set - API returned:', testData);
            }
          } catch (err) {
            console.error('[Signup] ❌ Test API error:', err);
          }
        }, 500);
        
        // Trigger custom event to update header
        window.dispatchEvent(new Event('auth-state-changed'));
        
        // Redirect immediately - header will re-check on page load
        window.location.href = returnUrl;
      } else {
        // Registration failed
        console.error('Registration failed:', result);
        // Handle error response structure: { error: { code, message } } or { error: string }
        const errorMessage = result.error?.message || result.error || result.message || 'Registration failed';
        showAlert(errorMessage, 'error');
      }
    } catch (error) {
      console.error('Registration error:', error);
      showAlert('An error occurred during registration', 'error');
    }
    setFormData({ email: '', password: '', confirmPassword: '' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  return (
    <>
      <AlertModalComponent />
      <div className="login-container relative">
      {/* Language Switcher - Top Right */}
      <div className="absolute top-6 right-6 z-50">
        <LanguageSwitcher />
      </div>

      {/* Left Side - Register Form */}
      <div className="login-section">
        <div className="login-logo-container">
          <Link href="/" className="login-logo-link">
            <FilezenLogo 
              className="h-20 w-auto" 
              animated={true}
            />
          </Link>
          <h1 className="login-title">{t['auth.signupTitle'] || 'Create your account'}</h1>
        </div>
        <p className="login-subtitle">
          {t['auth.haveAccount'] || 'Already have an account?'}{' '}
          <a href="/login" target="_blank" rel="noopener noreferrer">
            {t['auth.loginHere'] || 'Login here'}
          </a>
        </p>

        <div className="login-social-login">
          {socialLoginProviders.map((provider) => (
            <SocialLoginButton
              key={provider.name}
              provider={provider}
            />
          ))}
        </div>

        <div className="login-divider">
          <span>{t['auth.or'] || 'Or'}</span>
        </div>

        <form id="registerForm" onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label htmlFor="email">{t['auth.email'] || 'Email'}</label>
            <input
              type="email"
              id="email"
              placeholder={t['auth.enterEmail'] || 'Enter your email address'}
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="login-form-group">
            <label htmlFor="password">{t['auth.password'] || 'Password'}</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder={t['auth.enterPassword'] || 'Enter your password'}
                value={formData.password}
                onChange={handleInputChange}
                required
                style={{ paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#333'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#666'}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="login-form-group">
            <label htmlFor="confirmPassword">{t['auth.confirmPassword'] || 'Confirm Password'}</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                placeholder={t['auth.enterConfirmPassword'] || 'Confirm your password'}
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                style={{ paddingRight: '40px' }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#333'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#666'}
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button type="submit" className="login-btn">{t['auth.signUp'] || 'Sign up'}</button>
        </form>
      </div>

      {/* Right Side - Benefits */}
      <div className="login-benefits-section">
        <div className="login-premium-badge-container">
          <PremiumBadge />
        </div>
        <h2 className="login-benefits-title">With fileZen Premium, you get:</h2>

        <ul className="login-benefits-list">
          {benefits.map((benefit, index) => (
            <BenefitItem key={index} benefit={benefit} />
          ))}
        </ul>

        <p className="login-footer-note">
          fileZen Premium enhances your document workflow with premium features,
          allowing you to work more efficiently with all your files.
        </p>
      </div>
    </div>
    </>
  );
};

export default SignupPage;