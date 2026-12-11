import { useEffect, useState, type FormEvent } from 'react';
import { api, ApiError, type Me } from '../api';
import { ROLES, roleInfo } from '../roles';

interface SettingsPageProps {
  me: Me;
  onUpdate: (me: Me) => void;
  onLogout: () => void;
}

interface Notice {
  kind: 'ok' | 'error';
  text: string;
}

function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return '网络异常，请稍后再试';
}

export default function SettingsPage({ me, onUpdate, onLogout }: SettingsPageProps) {
  const [name, setName] = useState(me.name);
  const [savingName, setSavingName] = useState(false);
  const [savingRole, setSavingRole] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const role = roleInfo(me.role);

  useEffect(() => {
    document.title = '设置 · LabSide';
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function refresh(summary: string) {
    const fresh = await api.me();
    onUpdate(fresh);
    setNotice({ kind: 'ok', text: summary });
  }

  async function handleNameSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNotice({ kind: 'error', text: '姓名不能为空' });
      return;
    }
    if (trimmed === me.name) return;

    setSavingName(true);
    try {
      await api.updateMe({ name: trimmed });
      setName(trimmed);
      await refresh('姓名已更新');
    } catch (error) {
      setNotice({ kind: 'error', text: messageOf(error) });
    } finally {
      setSavingName(false);
    }
  }

  async function handleRoleSelect(key: string) {
    if (savingRole || key === me.role) return;
    setSavingRole(key);
    try {
      await api.updateMe({ role: key });
      await refresh('角色已更新');
    } catch (error) {
      setNotice({ kind: 'error', text: messageOf(error) });
    } finally {
      setSavingRole(null);
    }
  }

  async function handlePasswordSubmit(event: FormEvent) {
    event.preventDefault();
    if (newPassword.length < 8) {
      setNotice({ kind: 'error', text: '新密码至少 8 位' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotice({ kind: 'error', text: '两次输入的新密码不一致' });
      return;
    }

    setSavingPassword(true);
    try {
      await api.updateMe({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await refresh('密码已更新');
    } catch (error) {
      setNotice({ kind: 'error', text: messageOf(error) });
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      onLogout();
    }
  }

  return (
    <div className="page-stack settings">
      <header className="page-head">
        <p className="eyebrow">Settings</p>
        <h1>设置</h1>
        <p className="page-sub">姓名、角色和密码都可以自己调整。</p>
      </header>

      <section className="panel">
        <div className="panel__head">
          <h2>个人资料</h2>
          <p>用户名是登录凭据，创建后不可修改。</p>
        </div>

        <div className="profile-row">
          <div className={`avatar avatar--md${role ? '' : ' avatar--empty'}`}>
            {role ? (
              <img src={role.avatar} alt={`${role.label}头像`} />
            ) : (
              <span aria-hidden="true">{me.name.slice(0, 1)}</span>
            )}
          </div>
          <div>
            <p className="profile-row__name">{me.name}</p>
            <p className="handle">@{me.username}</p>
          </div>
        </div>

        <form className="settings-form" onSubmit={handleNameSubmit}>
          <div className="field-row">
            <label className="field">
              <span>姓名</span>
              <input
                type="text"
                value={name}
                maxLength={64}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label className="field">
              <span>用户名</span>
              <input type="text" value={me.username} disabled />
            </label>
          </div>
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={savingName || !name.trim() || name.trim() === me.name}
            >
              {savingName ? '保存中…' : '保存姓名'}
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2>角色</h2>
          <p>选一个最贴近现在的你，随时可以更换。</p>
        </div>

        <div className="role-grid" role="group" aria-label="选择角色">
          {ROLES.map((item) => {
            const active = me.role === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`role-tile${active ? ' is-active' : ''}`}
                aria-pressed={active}
                onClick={() => void handleRoleSelect(item.key)}
                disabled={savingRole !== null}
              >
                <span className="role-tile__avatar">
                  <img src={item.avatar} alt="" />
                </span>
                <span className="role-tile__label">{item.label}</span>
                <span className="role-tile__blurb">{item.blurb}</span>
                {active ? <span className="role-tile__check">已选择</span> : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h2>修改密码</h2>
          <p>修改后当前设备会保持登录，其他设备需要重新登录。</p>
        </div>

        <form className="settings-form" onSubmit={handlePasswordSubmit}>
          <label className="field">
            <span>当前密码</span>
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span>新密码</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>确认新密码</span>
              <input
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </label>
          </div>
          <div className="form-actions">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={savingPassword || !currentPassword || newPassword.length < 8}
            >
              {savingPassword ? '更新中…' : '更新密码'}
            </button>
          </div>
        </form>
      </section>

      <section className="panel panel--quiet">
        <div className="logout-row">
          <div>
            <h2>退出登录</h2>
            <p>下次登录需要重新输入用户名和密码。</p>
          </div>
          <button type="button" className="btn btn--danger" onClick={() => void handleLogout()}>
            退出登录
          </button>
        </div>
      </section>

      {notice ? (
        <div className={`toast toast--${notice.kind}`} role="status">
          {notice.text}
        </div>
      ) : null}
    </div>
  );
}
