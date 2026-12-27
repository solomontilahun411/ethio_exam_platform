import { useEffect, useState } from 'react';
import { LogOut, Plus, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { translateSubjectName } from '../i18n/translations';
import {
  claimInstructorAccess,
  createExam,
  fetchAdminSetupStatus,
  updateProfile,
} from '../lib/api';
import type { GradeLevel, SafeUser, Subject } from '../shared/examLogic';

interface ProfilePageProps {
  user: SafeUser;
  subjects: Subject[];
  onUserUpdated: (user: SafeUser) => void;
  onExamCreated: () => void;
  onSignOut: () => void;
}

interface DraftQuestion {
  text: string;
  choices: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

const emptyQuestion = (): DraftQuestion => ({
  text: '',
  choices: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
});

export function ProfilePage({
  user,
  subjects,
  onUserUpdated,
  onExamCreated,
  onSignOut,
}: ProfilePageProps) {
  const { lang, t } = useLanguage();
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

  // Exam creator (admin/teacher only)
  const [examTitle, setExamTitle] = useState('');
  const [examDesc, setExamDesc] = useState('');
  const [subjectId, setSubjectId] = useState<number>(subjects[0]?.id ?? 1);
  const [examGrade, setExamGrade] = useState<GradeLevel>(12);
  const [examDuration, setExamDuration] = useState(15);
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([emptyQuestion()]);
  const [examMsg, setExamMsg] = useState('');
  const [examErr, setExamErr] = useState('');
  const [publishing, setPublishing] = useState(false);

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

  const handlePublishExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setExamMsg('');
    setExamErr('');
    setPublishing(true);
    try {
      await createExam({
        title: examTitle.trim(),
        description: examDesc.trim(),
        subjectId,
        grade: examGrade,
        year: new Date().getFullYear(),
        durationMinutes: examDuration,
        questions: draftQuestions,
      });
      setExamMsg(t.profile.publishedMsg);
      setExamTitle('');
      setExamDesc('');
      setDraftQuestions([emptyQuestion()]);
      onExamCreated();
    } catch (err) {
      setExamErr(err instanceof Error ? err.message : 'Could not publish exam.');
    } finally {
      setPublishing(false);
    }
  };

  const isInstructor = user.role === 'teacher' || user.role === 'admin';

  return (
    <main className="max-w-4xl mx-auto px-6 py-12 lg:py-16 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dde2d9] pb-6">
        <div>
          <p className="text-sm font-medium text-[#15623a] mb-1">
            @{user.username} ·{' '}
            {user.role === 'admin' ? t.profile.adminRole : t.profile.studentRole}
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

      {/* Instructor Access / Exam Publishing */}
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
          {claimErr && <p role="alert" className="text-sm text-[#b42318] mt-2">{claimErr}</p>}
          {claimMsg && <p className="text-sm font-medium text-[#15623a] mt-2">{claimMsg}</p>}
        </section>
      ) : (
        <section className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[#16201a]">
            {t.profile.publishTitle}
          </h2>
          <p className="text-sm text-[#4b5850] mt-1">{t.profile.publishDesc}</p>

          <form onSubmit={handlePublishExam} className="mt-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="new-exam-title"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.profile.examTitleLabel}
                </label>
                <input
                  id="new-exam-title"
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-exam-subject"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.profile.subjectLabel}
                </label>
                <select
                  id="new-exam-subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {translateSubjectName(s.name, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="new-exam-grade"
                    className="block text-sm font-medium text-[#16201a] mb-1.5"
                  >
                    {t.profile.gradeLabel}
                  </label>
                  <select
                    id="new-exam-grade"
                    value={examGrade}
                    onChange={(e) => setExamGrade(Number(e.target.value) as GradeLevel)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                  >
                    <option value={6}>{t.gradeWord(6)}</option>
                    <option value={8}>{t.gradeWord(8)}</option>
                    <option value={12}>{t.gradeWord(12)}</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-exam-duration"
                    className="block text-sm font-medium text-[#16201a] mb-1.5"
                  >
                    {t.profile.minutesLabel}
                  </label>
                  <input
                    id="new-exam-duration"
                    type="number"
                    min={5}
                    max={240}
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="new-exam-desc"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.profile.shortDescLabel}
                </label>
                <input
                  id="new-exam-desc"
                  type="text"
                  value={examDesc}
                  onChange={(e) => setExamDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-5 pt-4 border-t border-[#eff2ec]">
              {draftQuestions.map((dq, qIdx) => (
                <div key={qIdx} className="p-4 bg-[#f7f8f5] rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#16201a]">
                      {t.profile.questionWord} {qIdx + 1}
                    </span>
                    {draftQuestions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraftQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                        }
                        aria-label={`Remove question ${qIdx + 1}`}
                        className="text-xs text-[#b42318] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> {t.profile.remove}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={dq.text}
                    onChange={(e) =>
                      setDraftQuestions((prev) =>
                        prev.map((item, i) =>
                          i === qIdx ? { ...item, text: e.target.value } : item,
                        ),
                      )
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                  />
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {dq.choices.map((ch, cIdx) => (
                      <div key={cIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={dq.correctIndex === cIdx}
                          aria-label={`Mark option ${cIdx + 1} as correct for question ${qIdx + 1}`}
                          onChange={() =>
                            setDraftQuestions((prev) =>
                              prev.map((item, i) =>
                                i === qIdx ? { ...item, correctIndex: cIdx } : item,
                              ),
                            )
                          }
                        />
                        <input
                          type="text"
                          value={ch}
                          onChange={(e) =>
                            setDraftQuestions((prev) =>
                              prev.map((item, i) => {
                                if (i !== qIdx) return item;
                                const nextChoices = [...item.choices] as [
                                  string,
                                  string,
                                  string,
                                  string,
                                ];
                                nextChoices[cIdx] = e.target.value;
                                return { ...item, choices: nextChoices };
                              }),
                            )
                          }
                          placeholder={`${String.fromCharCode(65 + cIdx)}`}
                          className="flex-1 px-3 py-1.5 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={dq.explanation}
                    onChange={(e) =>
                      setDraftQuestions((prev) =>
                        prev.map((item, i) =>
                          i === qIdx ? { ...item, explanation: e.target.value } : item,
                        ),
                      )
                    }
                    placeholder={t.result.explanation}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#cfd6cc] rounded-md focus:border-[#15623a] focus:outline-none"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() => setDraftQuestions((prev) => [...prev, emptyQuestion()])}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15623a] hover:underline cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {t.profile.addQuestionBtn}
              </button>
            </div>

            {examErr && <p role="alert" className="text-sm text-[#b42318]">{examErr}</p>}
            {examMsg && <p className="text-sm font-medium text-[#15623a]">{examMsg}</p>}

            <button
              type="submit"
              disabled={publishing}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] disabled:opacity-60 cursor-pointer"
            >
              {publishing ? t.profile.publishing : t.profile.publishBtn}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
