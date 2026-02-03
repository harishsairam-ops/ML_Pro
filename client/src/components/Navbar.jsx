import { Link, useLocation } from 'react-router-dom';
import { Shield, Activity, BarChart3, Lock } from 'lucide-react';
import clsx from 'clsx';

const Navbar = () => {
    const location = useLocation();

    const NavItem = ({ to, label, icon: Icon }) => (
        <Link
            to={to}
            className={clsx(
                "flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300",
                location.pathname === to
                    ? "bg-primary/20 text-primary border border-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
            )}
        >
            <Icon size={18} />
            <span className="font-medium">{label}</span>
        </Link>
    );

    return (
        <nav className="fixed top-0 left-0 right-0 h-16 border-b border-white/10 bg-background/80 backdrop-blur-lg z-50 flex items-center px-8 justify-between">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
                    <Shield className="text-white" size={18} />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                    SecureML Guard
                </span>
            </div>

            <div className="flex items-center gap-2">
                <NavItem to="/" label="Dashboard" icon={BarChart3} />
                <NavItem to="/evaluate" label="New Evaluation" icon={Activity} />
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm">
                    <Lock size={14} />
                    <span>System Secure</span>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
