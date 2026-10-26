import { NavLink } from "react-router-dom";
import { IconHome, IconInfo, IconList, IconMap } from "./icons.jsx";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: IconHome, end: true },
  { to: "/explore", label: "Explore Assets", icon: IconList },
  { to: "/map", label: "Village Map", icon: IconMap },
  { to: "/about", label: "About", icon: IconInfo },
];

function linkClass({ isActive }) {
  return [
    "flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold",
    isActive
      ? "bg-white text-village-800 shadow-sm"
      : "text-village-50 hover:bg-village-800",
  ].join(" ");
}

export default function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-village-800 px-5 py-6">
        <p className="text-sm font-semibold tracking-wide text-village-200 uppercase">
          Village
        </p>
        <p className="mt-1 text-2xl font-bold text-white">Asset Mapping</p>
        <p className="mt-2 text-sm leading-relaxed text-village-100">
          A simple public view of roads, water, buildings, and other community assets.
        </p>
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-2 p-4">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={linkClass}
            onClick={onNavigate}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 text-xs leading-relaxed text-village-100">Residents can browse public village assets without signing in.</div>
    </div>
  );
}
