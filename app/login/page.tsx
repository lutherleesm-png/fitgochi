'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isSignUp) {
        // 회원가입
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) throw error;
        setMessage('확인 이메일을 보냈어요! 이메일을 확인해주세요.');
      } else {
        // 로그인
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
        router.push('/');
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했어요');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* 타이틀 */}
        <div className="text-center mb-8">
          <h1
            className="text-2xl font-bold mb-2"
            style={{
              color: 'var(--primary)',
              textShadow: '0 0 10px var(--primary)',
            }}
          >
            FitGotchi
          </h1>
          <p className="text-xs" style={{ color: 'var(--foreground)' }}>
            나만의 AI 운동 파트너
          </p>
        </div>

        {/* 카드 */}
        <div
          className="p-6 rounded-lg"
          style={{
            backgroundColor: 'var(--surface)',
            border: '4px solid var(--border)',
            boxShadow: '8px 8px 0 rgba(0,0,0,0.3)',
          }}
        >
          {/* 에러/메시지 */}
          {error && (
            <div
              className="mb-4 p-3 rounded text-xs"
              style={{
                backgroundColor: 'rgba(255, 107, 107, 0.2)',
                border: '2px solid var(--secondary)',
                color: 'var(--secondary)',
              }}
            >
              {error}
            </div>
          )}

          {message && (
            <div
              className="mb-4 p-3 rounded text-xs"
              style={{
                backgroundColor: 'rgba(0, 255, 136, 0.2)',
                border: '2px solid var(--primary)',
                color: 'var(--primary)',
              }}
            >
              {message}
            </div>
          )}

          {/* 폼 */}
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label
                className="block text-xs mb-2"
                style={{ color: 'var(--foreground)' }}
              >
                이메일
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 rounded text-sm"
                style={{
                  backgroundColor: 'var(--background)',
                  border: '2px solid var(--border)',
                  color: 'var(--foreground)',
                }}
                placeholder="hello@example.com"
                required
              />
            </div>

            <div>
              <label
                className="block text-xs mb-2"
                style={{ color: 'var(--foreground)' }}
              >
                비밀번호
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 rounded text-sm"
                style={{
                  backgroundColor: 'var(--background)',
                  border: '2px solid var(--border)',
                  color: 'var(--foreground)',
                }}
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded font-bold text-sm transition-transform hover:scale-105 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--background)',
                boxShadow: '4px 4px 0 rgba(0,0,0,0.3)',
              }}
            >
              {loading ? '로딩...' : isSignUp ? '회원가입' : '로그인'}
            </button>
          </form>

          {/* 구분선 */}
          <div className="flex items-center my-4">
            <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
            <span className="px-3 text-xs" style={{ color: 'var(--foreground)' }}>
              또는
            </span>
            <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }} />
          </div>

          {/* Google 로그인 */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 rounded font-bold text-sm transition-transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'var(--background)',
              border: '2px solid var(--border)',
              color: 'var(--foreground)',
            }}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google로 계속하기
          </button>

          {/* 전환 링크 */}
          <p className="text-center mt-4 text-xs" style={{ color: 'var(--foreground)' }}>
            {isSignUp ? '이미 계정이 있나요?' : '계정이 없나요?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
                setMessage(null);
              }}
              className="underline"
              style={{ color: 'var(--primary)' }}
            >
              {isSignUp ? '로그인' : '회원가입'}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}
