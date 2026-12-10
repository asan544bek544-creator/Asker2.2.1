import { useState } from 'react';

interface AuthScreenProps {
  onAuthed: (nickname: string) => void;
}

export default function AuthScreen({ onAuthed }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const emailFromNick = (nick: string) => `${nick.toLowerCase().trim()}@grouse.game`;

  const submit = async () => {
    const nick = nickname.trim();
    if (nick.length < 3) {
      setError('Ник должен быть от 3 символов');
      return;
    }
    if (password.length < 4) {
      setError('Пароль должен быть от 4 символов');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const sb = (await import('../game/supabaseClient')).getSupabase();
      if (!sb) {
        setError('База недоступна');
        setBusy(false);
        return;
      }
      const email = emailFromNick(nick);
      if (mode === 'register') {
        const { error: err } = await sb.auth.signUp({ email, password });
        if (err) {
          if (err.message.includes('already') || err.message.includes('exist')) {
            setError('Такой ник уже занят');
          } else if (err.message.includes('Password')) {
            setError('Пароль слишком простой');
          } else {
            setError('Не получилось зарегистрироваться');
          }
          setBusy(false);
          return;
        }
        const userId = (await sb.auth.getUser()).data.user?.id;
        if (userId) {
          await sb.from('profiles').upsert({ id: userId, nickname: nick, coins: 0 });
        }
        onAuthed(nick);
      } else {
        const { error: err } = await sb.auth.signInWithPassword({ email, password });
        if (err) {
          setError('Неверный ник или пароль');
          setBusy(false);
          return;
        }
        onAuthed(nick);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="title-bg" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24 }}>
      <h1 className="font-display big-num" style={{ fontSize: 34, margin: 0, color: '#FFC93C' }}>
        {mode === 'register' ? 'Регистрация' : 'Вход'}
      </h1>

      <div className="cartoon-panel" style={{ padding: 20, width: '100%', maxWidth: 320, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Твой ник"
          maxLength={20}
          style={{ padding: '12px 16px', border: '3px solid #1a1a1a', borderRadius: 14, fontSize: 16, outline: 'none' }}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Пароль"
          type="password"
          maxLength={40}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          style={{ padding: '12px 16px', border: '3px solid #1a1a1a', borderRadius: 14, fontSize: 16, outline: 'none' }}
        />
        {error && <div style={{ color: '#B5303A', fontWeight: 700, fontSize: 14, textAlign: 'center' }}>{error}</div>}
        <button className="cartoon-btn gold" style={{ fontSize: 18, padding: 12 }} onClick={submit} disabled={busy}>
          {busy ? 'Подожди...' : mode === 'register' ? 'Создать аккаунт' : 'Войти'}
        </button>
        <button
          className="cartoon-btn small"
          style={{ fontSize: 14 }}
          onClick={() => {
            setMode(mode === 'register' ? 'login' : 'register');
            setError(null);
          }}
          disabled={busy}
        >
          {mode === 'register' ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
        </button>
      </div>
    </div>
  );
}
