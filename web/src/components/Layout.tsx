import { Link, NavLink, Outlet } from 'react-router-dom';
import type { Me } from '../api';
import { roleInfo } from '../roles';

interface LayoutProps {
  me: Me;
}

const NAV = [
  { to: '/', label: '身份卡', end: true },
  { to: '/activity', label: '活动', end: false },
  { to: '/xp', label: '经验细则', end: false },
  { to: '/settings', label: '设置', end: false },
];

export default function Layout({ me }: LayoutProps) {
  const role = roleInfo(me.role);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand" aria-label="LabSide 首页">
            <span className="brand__mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="brand__text">
              Lab<span>Side</span>
            </span>
          </Link>

          <nav className="nav" aria-label="主导航">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link to="/" className="header-face" aria-label={`${me.name} 的身份卡`}>
            {role ? (
              <img src={role.avatar} alt="" />
            ) : (
              <span className="header-face__initial">{me.name.slice(0, 1)}</span>
            )}
          </Link>
        </div>
      </header>

      <main className="page"><Outlet /></main>

      <footer className="site-footer">
        <span>LabSide · 记录每一次成长</span>
        <span className="site-footer__credit">
          头像插画：
          <a href="https://www.dicebear.com/styles/personas/" target="_blank" rel="noreferrer">
            Personas by Draftbit
          </a>
          （CC BY 4.0）
        </span>
      </footer>
    </div>
  );
}
