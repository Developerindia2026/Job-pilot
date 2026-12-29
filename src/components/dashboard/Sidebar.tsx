import { useRef, useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight, Plus, X, LogOut, UserRound } from "lucide-react";
import logo from "../../assets/logo-mark-opt.png";
import {
  ALL_CATEGORIES,
  NAV_GROUPS,
  QUICK_ACTIONS,
  type NavCategory,
} from "./navigation";
import ProfileAvatar from "./shared/ProfileAvatar";
import { getProfile } from "./shared/sampleData";
import { useNavigate } from "react-router-dom";
import axios from "axios";
/*
  DASHBOARD SIDEBAR

  How it works:
  - Desktop (1024px+): hover a category -> a small menu with its pages opens on the right.
  - Phones / tablets: the sidebar slides in from the left. Tap a category -> its pages open
    right below it (there is no hover on touch screens).
  - "Overview" has no sub pages, so it is a normal link.
*/

type SidebarProps = {
  open: boolean; // phones: is the sidebar visible?
  onClose: () => void; // phones: hide the sidebar
};

const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

// Style for one row in the sidebar
function rowClass(active: boolean, open: boolean) {
  if (active) return "bg-violet-500/15 text-white";
  if (open) return "bg-white/[0.06] text-white";
  return "text-slate-400 hover:bg-white/[0.06] hover:text-white";
}

// Style for a page link inside a category
const pageLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm transition ${
    isActive
      ? "bg-violet-500/15 font-medium text-white"
      : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
  }`;

export default function Sidebar({ open, onClose }: SidebarProps) {
  const backendRequest = import.meta.env.VITE_FRONTKEY;

  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { pathname } = useLocation();
  const profile = getProfile();

  const [openId, setOpenId] = useState<string | null>(null); // category whose pages are showing
  const [menuTop, setMenuTop] = useState(0); // desktop: how far from the top the hover menu appears
  const [createOpen, setCreateOpen] = useState(false); // "Create New" menu
  const closeTimer = useRef(0);

  // Show a category's pages. On desktop also work out where to place the hover menu.
  function showCategory(cat: NavCategory, button: HTMLElement) {
    window.clearTimeout(closeTimer.current);
    const box = button.getBoundingClientRect();
    const menuHeight = cat.pages.length * 38 + 64; // rough height of the menu
    const top = Math.min(box.top - 8, window.innerHeight - menuHeight - 12); // don't go below the screen
    setMenuTop(Math.max(12, top));
    setOpenId(cat.id);
  }

  // Wait a moment before closing, so the mouse can travel from the category to the menu
  function closeSoon() {
    closeTimer.current = window.setTimeout(() => setOpenId(null), 150);
  }

  function keepOpen() {
    window.clearTimeout(closeTimer.current);
  }

  // After choosing a page: close the hover menu, and the sidebar on phones
  function handlePageClick() {
    setOpenId(null);
    onClose();
  }

  const openCategory = ALL_CATEGORIES.find((cat) => cat.id === openId);
  const OpenIcon = openCategory?.icon;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      const response = await axios.post(`${backendRequest}/api/auth/logout`, {
        withCredentials: true,
      });
      console.log("check the mongoose connection");

      if (response.data.success) {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      console.log("Logout failed:", error);
    }
  };

  return (
    <>
      {/* Phones: dark background behind the open sidebar (tap to close) */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-ink-900 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ---------- Logo ---------- */}
        <div className="flex items-center gap-2 px-5 pt-5 pb-4">
          <img src={logo} alt="" width={26} height={24} />
          <span className="text-lg font-bold text-white">
            Job
            <span className="bg-linear-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
              Pilot
            </span>
          </span>
          <span className="rounded-md bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">
            PRO
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* ---------- Create New button + menu ---------- */}
        <div className="relative px-4 pb-3">
          <button
            type="button"
            onClick={() => setCreateOpen(!createOpen)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110"
          >
            <Plus size={16} /> Create New
            <ChevronDown
              size={15}
              className={`transition ${createOpen ? "rotate-180" : ""}`}
            />
          </button>

          {createOpen && (
            <>
              {/* click anywhere outside to close */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setCreateOpen(false)}
              />
              <ul className="animate-flyout absolute inset-x-4 top-full z-20 mt-1 rounded-xl border border-white/10 bg-ink-800 light:bg-ink-900 p-1.5 shadow-2xl shadow-black/60 light:shadow-slate-900/10">
                {QUICK_ACTIONS.map((action) => (
                  <li key={action}>
                    <button
                      type="button"
                      onClick={() => setCreateOpen(false)}
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      {action}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* ---------- Categories ---------- */}
        <nav
          className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:thin]"
          onScroll={() => isDesktop() && setOpenId(null)} // the hover menu would be in the wrong place
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mt-4 first:mt-1">
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {group.label}
              </p>

              <ul className="space-y-0.5">
                {group.categories.map((cat) => {
                  const Icon = cat.icon;
                  const isOpen = openId === cat.id;

                  // Direct page (Overview): a normal link
                  if (cat.path) {
                    return (
                      <li key={cat.id}>
                        <NavLink
                          to={cat.path}
                          end
                          onClick={handlePageClick}
                          className={({ isActive }) =>
                            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${rowClass(isActive, false)}`
                          }
                        >
                          <Icon size={18} /> {cat.title}
                        </NavLink>
                      </li>
                    );
                  }

                  // Category with pages: opens on hover (desktop) or tap (phones)
                  const isActive = pathname.startsWith(`/dashboard/${cat.id}/`);
                  return (
                    <li key={cat.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={(e) =>
                          isOpen
                            ? setOpenId(null)
                            : showCategory(cat, e.currentTarget)
                        }
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse" && isDesktop())
                            showCategory(cat, e.currentTarget);
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse" && isDesktop())
                            closeSoon();
                        }}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${rowClass(isActive, isOpen)}`}
                      >
                        <Icon
                          size={18}
                          className={isActive ? "text-violet-400" : ""}
                        />
                        <span className="flex-1 truncate text-left">
                          {cat.title}
                        </span>
                        <ChevronRight
                          size={15}
                          className={`shrink-0 text-slate-500 transition ${isOpen ? "max-lg:rotate-90" : ""}`}
                        />
                      </button>

                      {/* Phones / tablets: pages open right below the category */}
                      {isOpen && (
                        <ul className="mt-0.5 mb-1 ml-5 space-y-0.5 border-l border-white/10 pl-2 lg:hidden">
                          {cat.pages.map((page) => (
                            <li key={page.path}>
                              <NavLink
                                to={page.path}
                                onClick={handlePageClick}
                                className={pageLinkClass}
                              >
                                {page.title}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* ---------- User Profile Dropdown ---------- */}
        <div
          className="relative border-t border-white/10 p-3"
          ref={dropdownRef}
        >
          {/* User Profile Button */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-white/[0.06]"
          >
            <ProfileAvatar
              fullName={profile.fullName}
              photo={profile.photo}
              className="size-9 text-sm"
            />

            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-white">
                {profile.fullName}
              </span>
              <span className="block truncate text-xs text-slate-500">
                Pro plan · 5 days left
              </span>
            </span>

            <ChevronDown
              size={16}
              className={`text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </button>

          {/* Dropdown */}
          {isOpen && (
            <div className="absolute bottom-full left-3 right-3 z-50 mb-2 overflow-hidden rounded-xl border border-white/10 bg-ink-800 shadow-2xl shadow-black/30">
              {/* User Info */}
              <div className="border-b border-white/10 px-3 py-3">
                <p className="truncate text-sm font-semibold text-white">
                  {profile.fullName}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Manage your account
                </p>
              </div>

              {/* View profile */}
              <div className="border-b border-white/10 p-2">
                <Link
                  to="/dashboard/profile"
                  onClick={() => {
                    setIsOpen(false);
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <UserRound size={17} />
                  View profile
                </Link>
              </div>

              {/* Logout */}
              <div className="p-2" onClick={handleLogout}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-400 transition hover:bg-white/[0.06]"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ---------- Desktop hover menu (shows the pages of the hovered category) ---------- */}
      {openCategory && OpenIcon && (
        <div
          className="fixed left-72 z-50 hidden pl-2 lg:block"
          style={{ top: menuTop }}
          onPointerEnter={keepOpen}
          onPointerLeave={closeSoon}
        >
          <div className="animate-flyout w-60 rounded-xl border border-white/10 bg-ink-800 light:bg-ink-900 p-2 shadow-2xl shadow-black/60 light:shadow-slate-900/10">
            <p className="mb-1 flex items-center gap-2 border-b border-white/10 px-3 pt-1.5 pb-2.5 text-sm font-semibold text-white">
              <OpenIcon size={16} className="text-violet-400" />{" "}
              {openCategory.title}
            </p>
            <ul className="space-y-0.5">
              {openCategory.pages.map((page) => (
                <li key={page.path}>
                  <NavLink
                    to={page.path}
                    onClick={handlePageClick}
                    className={pageLinkClass}
                  >
                    {page.title}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
