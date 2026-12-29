import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronDown, CreditCard, LogOut, Pencil, Settings, UserRound } from 'lucide-react';
import ProfileAvatar from './shared/ProfileAvatar';
import { getProfile, getProfileStrength } from './shared/sampleData';

/*
  USER MENU — the profile picture in the top bar.
  Click it to open a dropdown with the profile links and logout.
  It closes on: choosing a link, clicking outside, or pressing Escape.
*/

const itemClass =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white';

export default function UserMenu() {
  const API_URL = import.meta.env.VITE_FRONTKEY;
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const profile = getProfile();
  const strength = getProfileStrength(profile);

  const menuLinks = [
    { label: 'View profile', icon: UserRound, to: '/dashboard/profile' },
    { label: 'Edit profile', icon: Pencil, to: `/dashboard/profile/${profile.id}` },
    { label: 'Account settings', icon: Settings, to: '/dashboard/settings/account-settings' },
    { label: 'Subscription & billing', icon: CreditCard, to: '/dashboard/settings/subscription-billing' },
  ];

  // While the menu is open, close it on an outside click or Escape
  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    try {
      await axios.post(`${API_URL}/api/auth/logout`, {}, { withCredentials: true });
      navigate('/login', { replace: true });
    } catch (error) {
      console.log('Logout failed:', error);
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open user menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full p-0.5 transition hover:bg-white/10 sm:pr-2"
      >
        <ProfileAvatar fullName={profile.fullName} photo={profile.photo} className="size-9 text-sm" />
        <ChevronDown
          size={15}
          className={`hidden text-slate-500 transition-transform sm:block ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="animate-flyout absolute top-full right-0 z-50 mt-2 w-72 rounded-xl border border-white/10 bg-ink-800 shadow-2xl shadow-black/60 light:bg-ink-900 light:shadow-slate-900/10">
          {/* ---------- Who is logged in ---------- */}
          <div className="border-b border-white/10 p-4">
            <div className="flex items-center gap-3">
              <ProfileAvatar fullName={profile.fullName} photo={profile.photo} className="size-11" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{profile.fullName}</p>
                <p className="truncate text-xs text-slate-500">{profile.email}</p>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-xs">
              <span className="text-slate-400">Profile strength</span>
              <span className="font-semibold text-white">{strength}%</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500"
                style={{ width: `${strength}%` }}
              />
            </div>
          </div>

          {/* ---------- Links ---------- */}
          <ul className="p-2">
            {menuLinks.map(({ label, icon: Icon, to }) => (
              <li key={label}>
                <Link to={to} onClick={() => setOpen(false)} className={itemClass}>
                  <Icon size={16} className="text-slate-500" /> {label}
                </Link>
              </li>
            ))}
          </ul>

          {/* ---------- Logout ---------- */}
          <div className="border-t border-white/10 p-2">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-400 transition hover:bg-white/[0.06]"
            >
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
