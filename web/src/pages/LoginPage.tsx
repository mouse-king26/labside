import { useEffect, useState, type FormEvent } from 'react';
import { api, ApiError, type Me } from '../api';

interface LoginPageProps {
  onLogin: (me: Me) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    document.title = '登录 · LabSide';
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setError('');
    setPending(true);
    try {
      await api.login(username.trim(), password);
      onLogin(await api.me());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '网络异常，请稍后再试');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="login">
      <section className="login__hero">
        <div className="login__hero-inner">
          <div className="brand brand--hero">
            <span className="brand__mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="brand__text">
              Lab<span>Side</span>
            </span>
          </div>
          <h1>
            把每一次参与，
            <br />
            变成看得见的成长。
          </h1>
          <p>登录查看你的身份卡、经验值与升级进度。</p>
          <div className="ladder" aria-hidden="true">
            <span className="ladder__step">Idea</span>
            <span className="ladder__step">MVP</span>
            <span className="ladder__step">A 轮</span>
            <span className="ladder__step ladder__step--hot">IPO</span>
          </div>
        </div>
        <div className="login__orb login__orb--one" aria-hidden="true" />
        <div className="login__orb login__orb--two" aria-hidden="true" />
      </section>

      <form className="login__form" onSubmit={handleSubmit}>
        <header>
          <p className="eyebrow">Welcome back</p>
          <h2>登录 LabSide</h2>
          <p className="muted">账户由管理员创建，忘记密码请联系管理员重置。</p>
        </header>

        <label className="field">
          <span>用户名</span>
          <input
            type="text"
            name="username"
            placeholder="请输入姓名或用户名"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>密码</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <button type="submit" className="btn btn--primary btn--block" disabled={pending}>
          {pending ? '登录中…' : '登录'}
        </button>

        <p className="login__credit">
          头像插画：
          <a href="https://www.dicebear.com/styles/personas/" target="_blank" rel="noreferrer">
            Personas by Draftbit
          </a>
          （CC BY 4.0）
        </p>
      </form>
    </div>
  );
}
