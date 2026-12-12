import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Me } from '../api';
import { roleInfo } from '../roles';

interface CardPageProps {
  me: Me;
}

export default function CardPage({ me }: CardPageProps) {
  const role = roleInfo(me.role);
  const ratioPct = Math.round(me.ratio * 100);

  useEffect(() => {
    document.title = `${me.name} · LabSide`;
  }, [me.name]);

  return (
    <div className="card-page">
      <article className="id-card">
        <div className="id-card__glow" aria-hidden="true" />

        <div className="id-card__top">
          <span className="eyebrow">Member Card</span>
          <span className="level-chip">{me.level.label}</span>
        </div>

        <div className="id-card__main">
          <div className={`avatar avatar--lg${role ? '' : ' avatar--empty'}`}>
            {role ? (
              <img src={role.avatar} alt={`${role.label}头像`} />
            ) : (
              <span aria-hidden="true">{me.name.slice(0, 1)}</span>
            )}
          </div>

          <div className="id-card__info">
            <h1 className="id-card__name">{me.name}</h1>
            <p className="handle">
              @{me.username}
              {role ? (
                <>
                  <span className="dot" aria-hidden="true">
                    ·
                  </span>
                  {role.label}
                </>
              ) : null}
            </p>

            <Link to="/xp" className="xp-line" aria-label={`共 ${me.xp} XP，查看经验细则`}>
              <span className="xp-line__value">{me.xp}</span>
              <span className="xp-line__unit">XP</span>
              <span className="xp-line__more">查看经验细则 →</span>
            </Link>

            <div className="progress-block">
              <div className="progress-block__head">
                <span>升级进度</span>
                <span>
                  {me.nextLevel
                    ? `距 ${me.nextLevel.label} 还差 ${me.remaining} XP`
                    : '已达最高等级'}
                </span>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-label={`${me.level.label} 升级进度`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={ratioPct}
              >
                <span style={{ width: `${ratioPct}%` }} />
              </div>
              <p className="level-desc">{me.level.description}</p>
            </div>
          </div>
        </div>

        <div className="id-card__foot">
          <span>XP 由管理员按活动统一发放</span>
          <span className="id-card__seal" aria-hidden="true">
            LabSide
          </span>
        </div>
      </article>

      <div className="notice-card">
        <strong>LabSide 创业营</strong>
        <Link to="/activity">进入活动与我的记录 →</Link>
      </div>

      {!role ? (
        <div className="notice-card">
          还没有选择角色，身份卡少了点个性。
          <Link to="/settings">去挑一个 →</Link>
        </div>
      ) : null}
    </div>
  );
}
