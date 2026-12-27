import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { ApiError, loginStudent, registerStudent } from '../lib/api';
import {
  validateRegistrationInput,
  type GradeLevel,
  type SafeUser,
} from '../shared/examLogic';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  returnToExamId?: number;
  onSuccess: (user: SafeUser, returnToExamId?: number) => void;
}

export function AuthPage({
  initialMode = 'login',
  returnToExamId,
  onSuccess,
}: AuthPageProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  // Login state
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(12);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [registerError, setRegisterError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!identifier.trim() || !loginPassword) {
      setLoginError(t.auth.missingLoginError);
      return;
    }
    setSubmitting(true);
    try {
      const res = await loginStudent({
        identifier: identifier.trim(),
        password: loginPassword,
      });
      onSuccess(res.user, returnToExamId);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    const validation = validateRegistrationInput({
      fullName,
      username,
      email,
      phone,
      password,
      confirmPassword,
      grade,
    });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await registerStudent({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
        grade,
      });
      onSuccess(res.user, returnToExamId);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
      setRegisterError(
        err instanceof Error ? err.message : 'Could not create your account.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-lg mx-auto px-6 py-12 lg:py-16">
      <div className="text-center mb-8">
        <p className="text-sm font-medium text-[#15623a] mb-2">{t.auth.eyebrow}</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-[#16201a]">
          {mode === 'login' ? t.auth.welcomeBack : t.auth.createTitle}
        </h1>
        <p className="text-sm text-[#4b5850] mt-2">
          {returnToExamId ? t.auth.subtitleReturn : t.auth.subtitleDefault}
        </p>
      </div>

      <div className="bg-white border border-[#dde2d9] rounded-xl p-6 sm:p-8">
        {/* Segmented mode switch */}
        <div
          role="tablist"
          aria-label="Account access mode"
          className="grid grid-cols-2 gap-1 p-1 bg-[#eff2ec] rounded-lg mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setLoginError('');
            }}
            className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#16201a] shadow-xs'
                : 'text-[#4b5850] hover:text-[#16201a]'
            }`}
          >
            {t.auth.tabSignIn}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setRegisterError('');
            }}
            className={`py-2 text-sm font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-[#16201a] shadow-xs'
                : 'text-[#4b5850] hover:text-[#16201a]'
            }`}
          >
            {t.auth.tabRegister}
          </button>
        </div>

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.auth.identifierLabel}
              </label>
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t.auth.identifierPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.auth.passwordLabel}
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="p-3 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t.auth.signingIn : t.auth.tabSignIn}
            </button>

            <p className="text-center text-xs text-[#4b5850] pt-2">
              {t.auth.newHere}{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="font-semibold text-[#15623a] hover:underline cursor-pointer"
              >
                {t.auth.createLink}
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="reg-fullname"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.auth.fullName}
              </label>
              <input
                id="reg-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.auth.fullNamePlaceholder}
                aria-invalid={Boolean(fieldErrors.fullName)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
              />
              {fieldErrors.fullName && (
                <p className="text-xs text-[#b42318] mt-1">{fieldErrors.fullName}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.auth.username}
                </label>
                <input
                  id="reg-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="abebe_t"
                  aria-invalid={Boolean(fieldErrors.username)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
                />
                {fieldErrors.username && (
                  <p className="text-xs text-[#b42318] mt-1">{fieldErrors.username}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-grade"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.auth.gradeLabel}
                </label>
                <select
                  id="reg-grade"
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
                >
                  <option value={6}>{t.gradeWord(6)}</option>
                  <option value={8}>{t.gradeWord(8)}</option>
                  <option value={12}>{t.gradeWord(12)}</option>
                </select>
                {fieldErrors.grade && (
                  <p className="text-xs text-[#b42318] mt-1">{fieldErrors.grade}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.auth.email}
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="abebe@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="text-xs text-[#b42318] mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-sm font-medium text-[#16201a] mb-1.5"
              >
                {t.auth.phone}{' '}
                <span className="text-[#66736b] font-normal">{t.auth.optional}</span>
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 911 000 000"
                aria-invalid={Boolean(fieldErrors.phone)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
              />
              {fieldErrors.phone && (
                <p className="text-xs text-[#b42318] mt-1">{fieldErrors.phone}</p>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.auth.passwordLabel}
                </label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.auth.minChars}
                  aria-invalid={Boolean(fieldErrors.password)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
                />
                {fieldErrors.password && (
                  <p className="text-xs text-[#b42318] mt-1">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-sm font-medium text-[#16201a] mb-1.5"
                >
                  {t.auth.confirmPassword}
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.auth.repeatPassword}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfd6cc] rounded-md text-[#16201a] focus:border-[#15623a] focus:outline-none"
                />
                {fieldErrors.confirmPassword && (
                  <p className="text-xs text-[#b42318] mt-1">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            {registerError && (
              <div
                role="alert"
                className="p-3 bg-[#fdeceb] border border-[#f5c2bf] text-[#b42318] rounded-md text-sm"
              >
                {registerError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15623a] rounded-md hover:bg-[#0f4b2c] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t.auth.creatingAccount : t.auth.tabRegister}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
