import { useEffect, useState } from 'react';
import { ArrowRight, LogOut, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  claimInstructorAccess,
  fetchAdminSetupStatus,
  updateProfile,
} from '../lib/api';
import type { GradeLevel, SafeUser } from '../shared/examLogic';

interface ProfilePageProps {
  user: SafeUser;
  onUserUpdated: (user: SafeUser) => void;
  onOpenAdminPanel: () => void;
  onSignOut: () => void;
}

export function ProfilePage({
  user,
  onUserUpdated,
  onOpenAdminPanel,
  onSignOut,
}: ProfilePageProps) {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [grade, setGrade] = useState<GradeLevel>(user.grade);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Instructor claim state
  const [needsClaim, setNeedsClaim] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [claimMsg, setClaimMsg] = useState('');
  const [claimErr, setClaimErr] = useState('');
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    fetchAdminSetupStatus()
      .then((s) => setNeedsClaim(s.needsClaim))
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await updateProfile({ fullName: fullName.trim(), phone: phone.trim(), grade });
      onUserUpdated(res.user);
      setProfileMsg(t.profile.updatedMsg);
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimMsg('');
    setClaimErr('');
    if (passcode.length < 8) {
      setClaimErr(t.auth.minChars);
      return;
    }
    setClaiming(true);
    try {
      const res = await claimInstructorAccess(passcode);
      onUserUpdated(res.user);
      setClaimMsg(res.message);
      setPasscode('');
      setNeedsClaim(false);
    } catch (err) {
      setClaimErr(err instanceof Error ? err.message : 'Could not unlock instructor tools.');
    } finally {
      setClaiming(false);
    }
  };

  const isInstructor = user.role === 'teacher' || user.role === 'admin';

  return (
    <main className="max-w-4xl mx-auto px-6 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dde2d9] pb-6">
        <div>
          <p className="text-sm font-medium text-[#15623a] mb-1">
            @{user.username} ·{' '}
            {isInstructor ? t.profile.adminRole : t.profile.studentRole}
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#16201a]">
            {t.profile.title}
          </h1>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#b42318] bg-white border border-[#e7c4c2] rounded-md hover:bg-[#fdeceb] cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          {t.profile.signOut}
        </button>
      </div>

      {/* Profile Editor */}
      <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-[#16201a]">
          {t.profile.personalDetails}
        </h2>
        <p className="text-sm text-[#4b5850] mt-1">{user.email}</p>

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4 max-w-lg">
          <div>
            <label
              htmlFor="prof-fullname"
              className="block text-sm font-medium text-[#16201a] mb-1.5"
            >
              {t.auth.fullName}
            </label>
            <input
              id="prof-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prof-phone"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.auth.phone}
              </label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 911 000 000"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-grade"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.profile.targetGrade}
              </label>
              <select
                id="prof-grade"
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
              >
                <option value={6}>{t.gradeWord(6)}</option>
                <option value={8}>{t.gradeWord(8)}</option>
                <option value={12}>{t.gradeWord(12)}</option>
              </select>
            </div>
          </div>

          {profileErr && (
            <p role="alert" className="text-sm text-[#b42318]">
              {profileErr}
            </p>
          )}
          {profileMsg && (
            <p className="text-sm font-medium text-[#15623a]">{profileMsg}</p>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-60 cursor-pointer"
          >
            {savingProfile ? t.profile.saving : t.profile.saveChanges}
          </button>
        </form>
      </section>

      {/* Instructor Access / Full Admin Panel Link */}
      {!isInstructor ? (
        <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#16201a]">
            {t.profile.instructorTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-1 leading-relaxed max-w-xl">
            {needsClaim ? t.profile.instructorClaimDesc : t.profile.instructorUnlockDesc}
          </p>

          <form onSubmit={handleClaimAdmin} className="mt-5 flex flex-col sm:flex-row gap-3 max-w-md">
            <label htmlFor="admin-passcode" className="sr-only">
              Instructor passcode
            </label>
            <input
              id="admin-passcode"
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={
                needsClaim ? t.profile.setPasscodePlaceholder : t.profile.enterPasscodePlaceholder
              }
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={claiming}
              className="px-4 py-2 text-sm font-semibold text-[#16201a] bg-[#eff2ec] border border-[#cfd6cc] rounded-md hover:border-[#15623a] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {claiming
                ? t.profile.verifying
                : needsClaim
                  ? t.profile.setPasscodeBtn
                  : t.profile.unlockBtn}
            </button>
          </form>
          {claimErr && (
            <p role="alert" className="text-sm text-[#b42318] mt-2">
              {claimErr}
            </p>
          )}
          {claimMsg && <p className="text-sm font-medium text-[#15623a] mt-2">{claimMsg}</p>}
        </section>
      ) : (
        <section className="bg-[#e8f2ec] border border-[#c3dccd] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#15623a]">
              <ShieldCheck className="w-4 h-4" />
              {t.admin.eyebrow}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#16201a]">
              {t.admin.title}
            </h2>
            <p className="text-sm text-[#4b5850] max-w-xl leading-relaxed">
              {t.admin.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            {t.admin.openPanelBtn}
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}
    </main>
  );
}
