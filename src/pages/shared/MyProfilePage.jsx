import { useState, useEffect } from 'react';
import { profileService } from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/common/PageHeader';
import ProfileEditor from '../../components/profile/ProfileEditor';

export default function MyProfilePage() {
  const { user, updateSessionName } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    profileService
      .getProfileByUserId(user.id)
      .then(setProfile)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [user?.id, showToast]);

  const handleSave = async (updates) => {
    setSaving(true);
    try {
      const updated = await profileService.updateProfile(user.id, updates);
      setProfile(updated);
      updateSessionName(updated.name);
      showToast('Your profile has been updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Manage your academic, professional, and skill details."
      />
      {loading ? (
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
      ) : (
        <ProfileEditor profile={profile} onSave={handleSave} saving={saving} />
      )}
    </div>
  );
}
