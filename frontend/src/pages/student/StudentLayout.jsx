
import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    BookOpen,
    ClipboardCheck,
    CreditCard,
    UserRound,
    LogOut,
    Menu,
    X,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

const StudentLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const navigationItems = [
        {
            name: "Dashboard",
            path: "/student",
            icon: LayoutDashboard,
        },
        {
            name: "My Courses",
            path: "/student/courses",
            icon: BookOpen,
        },
        {
            name: "Attendance",
            path: "/student/attendance",
            icon: ClipboardCheck,
        },
        {
            name: "Payments",
            path: "/student/payments",
            icon: CreditCard,
        },
        {
            name: "My Profile",
            path: "/student/profile",
            icon: UserRound,
        },
    ];

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <div className="h-screen overflow-hidden bg-gray-100">

            {/* Mobile Header */}
            <div className="flex h-[73px] items-center justify-between bg-[#071B41] px-5 lg:hidden">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F5A623] font-bold text-[#071B41]">
                        S
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-white">
                            Sipalaya
                        </p>
                        <p className="text-[10px] uppercase tracking-wider text-white/50">
                            Student Portal
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="rounded-md p-2 text-white"
                    aria-label="Toggle navigation"
                >
                    {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            <div className="flex h-[calc(100vh-73px)] lg:h-screen">

                {/* Sidebar */}
                <aside
                    className={`
                        fixed inset-y-0 left-0 z-50
                        flex w-64 flex-col bg-[#071B41] text-white
                        transition-transform duration-300
                        lg:relative lg:translate-x-0
                        ${isSidebarOpen
                            ? "translate-x-0"
                            : "-translate-x-full"
                        }
                    `}
                >

                    {/* Logo */}
                    <div className="hidden h-[73px] shrink-0 items-center border-b border-white/10 px-5 lg:flex">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F5A623] font-bold text-[#071B41]">
                                S
                            </div>

                            <div>
                                <p className="text-sm font-semibold">
                                    Sipalaya
                                </p>
                                <p className="text-[10px] uppercase tracking-wider text-white/50">
                                    Student Portal
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-1 px-3 py-5">
                        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                            Main Menu
                        </p>

                        {navigationItems.map((item) => {
                            const Icon = item.icon;

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === "/student"}
                                    onClick={() => setIsSidebarOpen(false)}
                                    className={({ isActive }) => `
                                        flex items-center gap-3 rounded-lg px-3 py-3
                                        text-sm font-medium transition
                                        ${isActive
                                            ? "bg-[#F5A623] text-[#071B41]"
                                            : "text-white/70 hover:bg-white/10 hover:text-white"
                                        }
                                    `}
                                >
                                    <Icon size={19} />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </nav>

                    {/* User and Logout */}
                    <div className="shrink-0 border-t border-white/10 p-3">

                        <div className="mb-3 flex items-center gap-3 rounded-lg bg-white/5 p-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5A623] text-sm font-bold text-[#071B41]">
                                {user?.firstName?.charAt(0)}
                                {user?.lastName?.charAt(0)}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {user?.firstName} {user?.lastName}
                                </p>
                                <p className="truncate text-xs text-white/40">
                                    {user?.email}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
                        >
                            <LogOut size={19} />
                            Logout
                        </button>
                    </div>
                </aside>

                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="min-w-0 flex-1 overflow-hidden">

                    {/* Desktop Header */}
                    <div className="hidden h-[73px] items-center justify-between border-b border-gray-200 bg-white px-8 lg:flex">
                        <div>
                            <p className="text-sm text-gray-500">
                                Welcome back,
                            </p>
                            <h1 className="text-lg font-semibold text-gray-900">
                                {user?.firstName} {user?.lastName}
                            </h1>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#071B41] text-sm font-semibold text-white">
                            {user?.firstName?.charAt(0)}
                            {user?.lastName?.charAt(0)}
                        </div>
                    </div>

                    {/* Page Content */}
                    <div className="h-full overflow-y-auto lg:h-[calc(100vh-73px)]">
                        <div className="p-5 sm:p-6 lg:p-8">
                            <Outlet />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default StudentLayout;
