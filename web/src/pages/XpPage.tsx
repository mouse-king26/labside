import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type GrantsResponse } from '../api';

const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export default function XpPage() {
  const [data, setData] = useState<GrantsResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = '经验细则 · LabSide';
    api
      .grants()
      .then(setData)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : '加载失败'));
  }, []);

  return (
    <div className="page-stack">
      <header className="page-head">
        <p className="eyebrow">XP Ledger</p>
        <h1>经验细则</h1>
        <p className="page-sub">每一次参与，都会留在这里。</p>
      </header>

      {error ? <p className="form-error">{error}</p> : null}

      <section className="xp-summary">
        <div>
          <span className="xp-summary__label">累计 XP</span>
          <strong className="xp-summary__value">{data ? data.total : '—'}</strong>
        </div>
        <Link to="/" className="btn btn--ghost">
          返回身份卡
        </Link>
      </section>

      {!data ? (
        <p className="muted">加载中…</p>
      ) : data.groups.length === 0 ? (
        <div className="empty-state">
          <p>还没有发放记录。</p>
          <p className="muted">参加下一次活动，XP 就会出现在这里。</p>
        </div>
      ) : (
        <div className="ledger">
          {data.groups.map((group) => (
            <section className="activity-card" key={group.activityId}>
              <header className="activity-card__head">
                <div>
                  <h2>{group.title}</h2>
                  <time dateTime={group.createdAt}>{dateFormat.format(new Date(group.createdAt))}</time>
                </div>
                <span className="activity-card__total">
                  +{group.grants.reduce((sum, grant) => sum + grant.xp, 0)}
                </span>
              </header>
              <ul className="activity-card__list">
                {group.grants.map((grant, index) => (
                  <li key={`${group.activityId}-${index}`}>
                    <span className="activity-card__reason">{grant.reason}</span>
                    <span className="xp-tag">+{grant.xp} XP</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
