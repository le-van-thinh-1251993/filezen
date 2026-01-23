'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, CreditCard, Crown, Shield, ArrowLeft, Lock } from 'lucide-react';
import { useLanguage } from '@/components/language-context';
import { Button } from '@/components/ui/button';
import { useAlertModal } from '@/components/alert-modal';

interface UserData {
  id: string;
  email: string;
  role: string;
  locale: string;
  name?: string | null;
  lastName?: string | null;
  country?: string | null;
  timezone?: string | null;
  createdAt: string;
  oauthAccounts: Array<{
    id: string;
    provider: string;
    email: string | null;
    name: string | null;
    picture: string | null;
  }>;
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'payment'>('profile');
  const { t } = useLanguage();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (!response.ok) {
        // HTTP error - redirect to login
        window.location.href = '/login';
        return;
      }

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Non-JSON response received:', contentType);
        window.location.href = '/login';
        return;
      }

      const result = await response.json();

      // Check if response has error field (error response format)
      if (result.error) {
        // API returned error - redirect to login
        window.location.href = '/login';
        return;
      }

      // Check if response has success and data.user (success response format)
      if (result.success && result.data?.user) {
        setUser(result.data.user);
      } else {
        // No user data - redirect to login
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      // On error, redirect to login
      window.location.href = '/login';
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-foreground hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t['common.back'] || 'Back'}</span>
          </Button>
        </div>

        <div className="flex gap-8">
          {/* Left Sidebar - Ẩn trên mobile, hiện từ lg trở lên */}
          <aside className="hidden lg:block lg:w-64 flex-shrink-0">
            <div className="bg-white dark:bg-card border border-border rounded-lg p-6 mb-4">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-3">
                  {user.oauthAccounts?.[0]?.picture ? (
                    <img
                      src={user.oauthAccounts[0].picture}
                      alt={user.email}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <User className="h-10 w-10 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm text-green-600 dark:text-green-500 font-semibold">{t['auth.accountSettings'] === 'Cài đặt tài khoản' ? 'Đã đăng ký' : 'Registered'}</p>
                <p className="text-base font-semibold text-foreground mt-1">
                  {user.name || user.email.split('@')[0] || 'User'}
                </p>
              </div>
            </div>

            <nav className="space-y-1">
              {/* Profile Section */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">
                  {t['settings.profile'] || 'Hồ sơ'}
                </p>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activeTab === 'profile'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50'
                    }`}
                >
                  <User className="h-5 w-5" />
                  <span className="text-sm font-medium">{t['auth.accountSettings'] || 'Tài khoản của tôi'}</span>
                </button>
              </div>

              {/* Password Section */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">
                  {t['settings.security'] || 'Bảo mật'}
                </p>
                <button
                  onClick={() => setActiveTab('password')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activeTab === 'password'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50'
                    }`}
                >
                  <Lock className="h-5 w-5" />
                  <span className="text-sm font-medium">{t['settings.changePassword'] || 'Đổi mật khẩu'}</span>
                </button>
              </div>

              {/* Payment Section */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">
                  {t['settings.payment'] || 'Thanh toán'}
                </p>
                <button
                  onClick={() => setActiveTab('payment')}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${activeTab === 'payment'
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/50'
                    }`}
                >
                  <CreditCard className="h-5 w-5" />
                  <span className="text-sm font-medium">{t['settings.payment'] || 'Thanh toán'}</span>
                </button>
              </div>

              {/* Admin Dashboard Section - Only for super_admin */}
              {user.role === 'super_admin' && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">
                    {t['settings.admin'] || 'Quản trị'}
                  </p>
                  <Link
                    href="/admin/login?returnUrl=/admin"
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-muted-foreground hover:bg-muted/50"
                  >
                    <Shield className="h-5 w-5" />
                    <span className="text-sm font-medium">{t['settings.adminDashboard'] || 'Bảng điều khiển Quản trị'}</span>
                  </Link>
                </div>
              )}
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {activeTab === 'profile' && <ProfileTab user={user} />}
            {activeTab === 'password' && <PasswordTab />}
            {activeTab === 'payment' && <PaymentTab />}
          </main>
        </div>
      </div>
    </div >
  );
}

function ProfileTab({ user }: { user: UserData }) {
  const { t } = useLanguage();
  const { showAlert, AlertModalComponent } = useAlertModal();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name || user.email.split('@')[0] || '',
    lastName: user.lastName || '',
    country: user.country || 'Vietnam',
    timezone: user.timezone || '',
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/auth/update', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          name: formData.name,
          lastName: formData.lastName,
          country: formData.country,
          timezone: formData.timezone,
        }),
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response received:', contentType, text.substring(0, 100));
        showAlert(
          t['settings.save'] === 'Lưu' ? 'Lỗi: Phản hồi không hợp lệ từ server' : 'Error: Invalid response from server',
          'error'
        );
        return;
      }

      const result = await response.json();

      if (response.ok) {
        showAlert(
          t['settings.save'] === 'Lưu' ? 'Đã lưu thay đổi thành công!' : 'Changes saved successfully!',
          'success'
        );
        setIsEditing(false);
        // Optionally refresh user data
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        const errorMessage = result.error?.message || result.error || 'Failed to save changes';
        showAlert(errorMessage, 'error');
      }
    } catch (error) {
      console.error('Save error:', error);
      showAlert(
        t['settings.save'] === 'Lưu' ? 'Có lỗi xảy ra khi lưu thay đổi' : 'An error occurred while saving',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      name: user.name || user.email.split('@')[0] || '',
      lastName: user.lastName || '',
      country: user.country || 'Vietnam',
      timezone: user.timezone || '',
    });
    setIsEditing(false);
  };

  return (
    <>
      <AlertModalComponent />
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">{t['auth.accountSettings'] || 'Tài khoản của tôi'}</h1>
          <button className="px-3 py-2 sm:px-4 sm:py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold flex items-center gap-2 text-sm sm:text-base">
            <Crown className="h-5 w-5" />
            {t['auth.upgradePremium'] || 'Nâng cấp lên Tài khoản Premium'}
          </button>
        </div>

        {/* Profile Card */}
        <div className="bg-white dark:bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">{t['settings.profile'] || 'Hồ sơ'}</h2>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 font-medium text-sm"
            >
              {isEditing ? (t['settings.cancel'] || 'Cancel') : (t['settings.profile'] === 'Hồ sơ' ? 'Thay đổi' : 'Change')}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Tên</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
                />
              ) : (
                <p className="text-foreground">{formData.name || '-'}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Họ</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
                />
              ) : (
                <p className="text-foreground text-sm text-muted-foreground">{formData.lastName || (t['settings.notSet'] || 'Chưa đặt')}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Quốc gia</label>
              {isEditing ? (
                <select
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
                >
                  <option value="Vietnam">Vietnam</option>
                  <option value="USA">USA</option>
                  <option value="UK">UK</option>
                </select>
              ) : (
                <p className="text-foreground flex items-center gap-2">
                  {formData.country}
                  {formData.country === 'Vietnam' && <span>🇻🇳</span>}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Múi giờ</label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.timezone}
                  onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
                  placeholder="UTC+7"
                />
              ) : (
                <p className="text-foreground text-sm text-muted-foreground">{formData.timezone || (t['settings.notSet'] || 'Chưa đặt')}</p>
              )}
            </div>

            {isEditing && (

              <div className="flex flex-col lg:flex-row gap-8 pt-4">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium"
                >
                  {isSaving ? (t['settings.save'] === 'Lưu' ? 'Đang lưu...' : 'Saving...') : (t['settings.save'] || 'Save')}
                </button>
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="px-4 py-2 border border-border hover:bg-muted disabled:opacity-50 rounded-lg font-medium"
                >
                  {t['settings.cancel'] || 'Cancel'}
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex gap-4">
              <Link
                href="#"
                className="text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 font-medium text-sm"
              >
                {t['settings.businessDetails'] || 'Thông tin chi tiết về doanh nghiệp'}
              </Link>
              <Link
                href="#"
                className="text-blue-600 hover:text-blue-700 dark:text-blue-500 dark:hover:text-blue-400 font-medium text-sm"
              >
                {t['settings.subscriptions'] || 'Gói và Bộ chương trình'}
              </Link>
            </div>
          </div>
        </div>

        {/* Social Media Links Card */}
        <div className="bg-white dark:bg-card border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Liên kết mạng xã hội</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Kết nối tài khoản mạng xã hội để đăng nhập thông qua Facebook hoặc Google.
          </p>

          <div className="space-y-3">
            {user.oauthAccounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
              >
                {account.provider === 'facebook' && (
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    f
                  </div>
                )}
                {account.provider === 'google' && (
                  <div className="w-8 h-8 bg-white border border-border rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold">G</span>
                  </div>
                )}
                {account.provider === 'microsoft' && (
                  <div className="w-8 h-8 bg-white border border-border rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold">M</span>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {account.email || account.name || account.provider}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">{account.provider}</p>
                </div>
              </div>
            ))}

            {user.oauthAccounts.length === 0 && (
              <p className="text-sm text-muted-foreground">Chưa có tài khoản mạng xã hội nào được liên kết.</p>
            )}

            <div className="flex gap-3 pt-2">
              <Link
                href="/api/auth/oauth/facebook"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
              >
                <span className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                  f
                </span>
                Facebook
              </Link>
              <Link
                href="/api/auth/oauth/google"
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-border text-gray-900 dark:text-gray-100 rounded-lg text-sm font-medium"
              >
                <span className="w-5 h-5 bg-white dark:bg-gray-700 border border-border rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs">
                  G
                </span>
                Google
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function PasswordTab() {
  const { t } = useLanguage();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChanging, setIsChanging] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChangePassword = async () => {
    setError('');
    setSuccess(false);

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError(t['settings.passwordRequired'] || 'All fields are required');
      return;
    }

    if (newPassword.length < 8) {
      setError(t['settings.passwordMinLength'] || 'New password must be at least 8 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError(t['settings.passwordMismatch'] || 'New passwords do not match');
      return;
    }

    if (currentPassword === newPassword) {
      setError(t['settings.passwordSame'] || 'New password must be different from current password');
      return;
    }

    setIsChanging(true);
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Non-JSON response received:', contentType, text.substring(0, 100));
        setError(t['settings.passwordChangeError'] || 'An error occurred while changing password');
        return;
      }

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setSuccess(false), 5000);
      } else {
        const errorMessage = result.error?.message || result.error || (t['settings.passwordChangeFailed'] || 'Failed to change password');
        setError(errorMessage);
      }
    } catch (error) {
      console.error('Change password error:', error);
      setError(t['settings.passwordChangeError'] || 'An error occurred while changing password');
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">{t['settings.changePassword'] || 'Change Password'}</h1>

      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-6">{t['settings.changePassword'] || 'Change Password'}</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-sm text-green-600 dark:text-green-400">
              {t['settings.passwordChanged'] || 'Password changed successfully!'}
            </p>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t['settings.currentPassword'] || 'Current Password'}
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
              placeholder={t['settings.currentPasswordPlaceholder'] || 'Enter current password'}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t['settings.newPassword'] || 'New Password'}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
              placeholder={t['settings.newPasswordPlaceholder'] || 'Enter new password (min 8 characters)'}
            />
            <p className="text-xs text-muted-foreground mt-1">
              {t['settings.passwordHint'] || 'Password must be at least 8 characters long'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              {t['settings.confirmPassword'] || 'Confirm New Password'}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground"
              placeholder={t['settings.confirmPasswordPlaceholder'] || 'Confirm new password'}
            />
          </div>

          <div className="pt-4">
            <button
              onClick={handleChangePassword}
              disabled={isChanging}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium"
            >
              {isChanging
                ? (t['settings.changing'] || 'Changing...')
                : (t['settings.changePassword'] || 'Change Password')
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Lịch sử hóa đơn</h1>
        <button className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold flex items-center gap-2">
          <Crown className="h-5 w-5" />
          Nâng cấp lên Tài khoản Trả phí
        </button>
      </div>

      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">Tất cả các hóa đơn</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Ngày Hóa đơn</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Trạng thái</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Chi tiết</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Số lượng</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Phương thức Thanh toán</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Tải xuống</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Chưa có hóa đơn nào
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

