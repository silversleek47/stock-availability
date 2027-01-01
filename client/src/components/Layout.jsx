import { useDispatch, useSelector } from "react-redux";
import { NavLink, Outlet } from "react-router-dom";
import { logout } from "../store/authSlice";

const LINKS = [["/", "Dashboard"], ["/parts", "Parts"], ["/history", "History"]];

export default function Layout() {
  const dispatch = useDispatch();
  const { name, role } = useSelector((state) => state.auth.user);

  async function handleLogout() {
    try {
      await dispatch(logout()).unwrap();
    } catch (error) {
      window.alert(`You are still logged in. ${error.message}`);
    }
  }

  return (
    <>
      <header className="bg-navy-dark text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 px-4 pt-3">
          <span className="mr-auto text-xl font-semibold">Parts Stock</span>
          <span className="text-slate-300">{name} ({role})</span>
          <button className="cursor-pointer underline underline-offset-2" onClick={handleLogout}>Log out</button>
          <nav className="flex w-full gap-6">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"}
                className={({ isActive }) => `border-b-4 py-2 font-medium ${isActive ? "border-signal" : "border-transparent"}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </>
  );
}
