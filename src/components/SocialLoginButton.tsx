import React from 'react';

interface SocialLoginButtonProps {
  provider: {
    name: string;
    color: string;
    url: string;
  };
}

// Google Logo Component
const GoogleLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// Facebook Logo Component
const FacebookLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

// Microsoft Logo Component
const MicrosoftLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 0h11.377v11.372H0z" fill="#f25022"/>
    <path d="M12.623 0H24v11.372H12.623z" fill="#00a4ef"/>
    <path d="M0 12.628h11.377V24H0z" fill="#7fba00"/>
    <path d="M12.623 12.628H24V24H12.623z" fill="#ffb900"/>
  </svg>
);

const SocialLoginButton: React.FC<SocialLoginButtonProps> = ({ provider }) => {
  const handleClick = () => {
    // Redirect đến OAuth API route với returnUrl
    const providerName = provider.name.toLowerCase();
    const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/api/auth/oauth/${providerName}?returnUrl=${returnUrl}`;
  };

  const getLogo = () => {
    switch (provider.name.toLowerCase()) {
      case 'google':
        return <GoogleLogo />;
      case 'facebook':
        return <FacebookLogo />;
      case 'microsoft':
        return <MicrosoftLogo />;
      default:
        return null;
    }
  };

  // Special styling for Google button - force white background and red text
  const isGoogle = provider.name.toLowerCase() === 'google';
  
  // Use inline styles - they have higher specificity than CSS classes
  const buttonStyle: React.CSSProperties = isGoogle ? {
    backgroundColor: '#f5f5f5',
    color: '#EA4335',
    borderColor: '#EA4335',
    borderWidth: '1.5px',
    borderStyle: 'solid',
  } : {};

  const textStyle: React.CSSProperties = isGoogle ? {
    color: '#EA4335',
  } : {};

  return (
    <button
      className={`login-social-btn login-${provider.name.toLowerCase()}-btn`}
      onClick={handleClick}
      style={buttonStyle}
      data-google-btn={isGoogle ? 'true' : undefined}
    >
      <span className="login-social-logo">{getLogo()}</span>
      <span style={textStyle} className={isGoogle ? 'google-btn-text' : ''}>Continue with {provider.name}</span>
    </button>
  );
};

export default SocialLoginButton;