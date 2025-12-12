import React from 'react';

interface SocialLoginButtonProps {
  provider: {
    name: string;
    color: string;
    url: string;
  };
}

const SocialLoginButton: React.FC<SocialLoginButtonProps> = ({ provider }) => {
  const handleClick = () => {
    // Trong ứng dụng thực tế, bạn sẽ điều hướng đến OAuth flow
    console.log(`Redirecting to ${provider.name} OAuth`);
    window.open(provider.url, '_blank');
  };

  return (
    <button
      className={`login-social-btn login-${provider.name.toLowerCase()}-btn`}
      onClick={handleClick}
      style={{
        borderColor: provider.color,
        color: provider.color
      }}
    >
      Continue with {provider.name}
    </button>
  );
};

export default SocialLoginButton;