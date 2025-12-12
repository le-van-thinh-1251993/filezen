'use client';

import React, { useState, FormEvent } from 'react';
import SocialLoginButton from '@/components/SocialLoginButton';
import BenefitItem from '@/components/BenefitItem';

interface LoginForm {
  email: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState<LoginForm>({
    email: '',
    password: ''
  });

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
    'Batch processing',
    'Share documents',
    'Cloud storage',
    'Electronic signatures',
    'AI tools',
    'And more...'
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        // Login successful
        console.log('Login successful:', result);
        alert('Login successful!');
        // Redirect to dashboard or home
        window.location.href = '/';
      } else {
        // Login failed
        console.error('Login failed:', result);
        alert(result.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('An error occurred during login');
    }
    setFormData({ email: '', password: '' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  return (
    <div className="login-container">
      {/* Left Side - Login Form */}
      <div className="login-section">
        <div className="login-logo">
          <div className="login-logo-icon">D</div>
          <div className="login-logo-text">DocFlow</div>
        </div>
        
        <h1>Log in to DocFlow</h1>
        <p className="login-subtitle">
          Don't have an account?{' '}
          <a href="/signup" target="_blank" rel="noopener noreferrer">
            Create account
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
          <span>Or</span>
        </div>
        
        <form id="loginForm" onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label htmlFor="email">Email</label>
            <input 
              type="email" 
              id="email" 
              placeholder="Enter your email address" 
              value={formData.email}
              onChange={handleInputChange}
              required 
            />
          </div>
          
          <div className="login-form-group">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password" 
              placeholder="Enter your password" 
              value={formData.password}
              onChange={handleInputChange}
              required 
            />
          </div>
          
          <button type="submit" className="login-btn">Log in</button>
        </form>
        
        <a 
          href="/forgot-password" 
          className="login-forgot-password" 
          target="_blank" 
          rel="noopener noreferrer"
        >
          Forgot your password?
        </a>
      </div>
      
      {/* Right Side - Benefits */}
      <div className="login-benefits-section">
        <h2 className="login-benefits-title">With DocFlow Pro, you get:</h2>
        
        <ul className="login-benefits-list">
          {benefits.map((benefit, index) => (
            <BenefitItem key={index} benefit={benefit} />
          ))}
        </ul>
        
        <p className="login-footer-note">
          DocFlow Pro enhances your document workflow with premium features, 
          allowing you to work more efficiently with all your files.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;