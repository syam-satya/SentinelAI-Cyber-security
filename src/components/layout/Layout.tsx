import { useNavigate } from 'react-router-dom';
import { ReactNode, useState, useEffect, useRef } from 'react';
import {
    ShieldCheck,
    LayoutDashboard,
    Mail,
    Users,
    Activity,
    Settings,
    Search,
    Bell,
    LogOut,
    User,
    Scan,
    ShieldAlert,
    Loader2,
    X
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import { useAuth } from '../../context/AuthContext';

interface LayoutProps {
    children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const { state, scanUrl } = useSimulator();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    // Simple check for active route
    const activeRoute = window.location.pathname;
    const alertCount = state.alerts.filter(a => a.status === 'Active').length;

    const [searchUrl, setSearchUrl] = useState('');
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showScanner, setShowScanner] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    // Derive if input is URL
    const isUrl = searchUrl.includes('.') && !searchUrl.includes(' ');

    const handleScan = () => {
        if (!searchUrl) return;
        setIsScanning(true);
        setShowScanner(true);

        // Artificial delay for realism
        setTimeout(() => {
            scanUrl(searchUrl);
            setIsScanning(false);
            setSearchUrl('');
        }, 1200);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Close dropdowns on outside click
    const profileRef = useRef<HTMLDivElement>(null);
    const scannerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setShowProfileMenu(false);
            }
            if (scannerRef.current && !scannerRef.current.contains(event.target as Node) && !isScanning) {
                // Only close if not scanning to prevent accidental close
                // setShowScanner(false); // Let's keep scanner open until explicitly closed or new scan
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isScanning]);


    return (
        <div className="flex min-h-screen bg-background text-foreground overflow-hidden font-sans">
            {/* Sidebar */}
            <aside className="w-64 border-r border-white/5 bg-secondary/30 backdrop-blur-xl flex flex-col fixed h-full z-20">
                <div
                    onClick={() => navigate('/dashboard')}
                    className="p-6 flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                >
                    <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shadow-[0_0_15px_var(--accent)]">
                        <ShieldCheck className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg tracking-tight">SentinelAI</h1>
                        <p className="text-[10px] text-muted-foreground tracking-widest uppercase">Enterprise Defense</p>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <NavItem
                        icon={<LayoutDashboard />}
                        label="Dashboard"
                        active={activeRoute === '/dashboard'}
                        onClick={() => navigate('/dashboard')}
                    />

                    <div className="px-3 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-4">
                        Modules
                    </div>

                    <NavItem
                        icon={<Mail />}
                        label="Email Security"
                        active={activeRoute === '/email-security'}
                        onClick={() => navigate('/email-security')}
                        badge={state.emails.filter(e => e.status === 'Suspicious').length}
                    />
                    <NavItem
                        icon={<Users />}
                        label="Identity Protection"
                        active={activeRoute === '/adaptive-mfa'}
                        onClick={() => navigate('/adaptive-mfa')}
                        badge={state.mfaLogs.filter(l => l.status === 'Failed').length}
                    />
                    <NavItem
                        icon={<ShieldCheck />}
                        label="False Positives"
                        active={activeRoute === '/false-positives'}
                        onClick={() => navigate('/false-positives')}
                        badge={state.falsePositives.length}
                    />
                    <NavItem
                        icon={<Activity />}
                        label="Endpoint Monitor"
                        active={activeRoute === '/endpoint'}
                        onClick={() => navigate('/endpoint')}
                        badge={state.endpoints.filter(e => e.status !== 'Healthy').length}
                    />

                    <div className="pt-4 mt-auto border-t border-white/5">
                        <NavItem
                            icon={<Settings />}
                            label="Settings"
                            active={activeRoute === '/settings'}
                            onClick={() => navigate('/settings')}
                        />
                    </div>
                </nav>

                {/* Dynamic Sidebar Metrics - Derived State */}
                <div className="p-4 border-t border-white/5 space-y-3">
                    <div className="bg-white/5 rounded-lg p-3 text-xs border border-white/5 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex justify-between mb-1 relative z-10">
                            <span className="text-muted-foreground">Network Status</span>
                            <span className="text-green-400 font-mono flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                                ONLINE
                            </span>
                        </div>
                        <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                            <div
                                className="bg-green-400 h-full transition-all duration-1000"
                                style={{ width: '98%' }}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground">
                        <div className="bg-white/5 p-2 rounded border border-white/5 text-center">
                            <div className="font-bold text-white text-lg">{state.alerts.length}</div>
                            <div>Events</div>
                        </div>
                        <div className="bg-white/5 p-2 rounded border border-white/5 text-center">
                            <div className="font-bold text-white text-lg">{state.scanResults.length}</div>
                            <div>Scans</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 flex flex-col min-h-screen relative z-10 transition-all duration-300">
                {/* Header */}
                <header className="h-16 border-b border-white/5 bg-background/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-30">

                    {/* Search / Scan Bar */}
                    <div className="flex items-center gap-2 w-96 relative group" ref={scannerRef}>
                        <Search className="w-4 h-4 text-muted-foreground absolute left-3" />
                        <input
                            type="text"
                            value={searchUrl}
                            onChange={(e) => setSearchUrl(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleScan()} // Allow Enter key
                            placeholder="Scan URL, IP, or Domain..."
                            className="bg-black/20 border border-white/5 rounded-md py-1.5 pl-9 pr-12 text-sm w-full text-foreground placeholder-muted-foreground/50 focus:outline-none focus:border-accent transition-colors"
                        />
                        {isScanning ? (
                            <div className="absolute right-2 top-1.5">
                                <Loader2 className="w-4 h-4 text-accent animate-spin" />
                            </div>
                        ) : isUrl && (
                            <button
                                onClick={handleScan}
                                className="absolute right-1 top-1 bottom-1 px-2 bg-accent/20 text-accent hover:bg-accent hover:text-white rounded text-xs font-bold transition-all flex items-center gap-1"
                            >
                                <Scan size={12} /> SCAN
                            </button>
                        )}

                        {/* Scan Results Dropdown - Now shows dynamic new results */}
                        {showScanner && (
                            <div className="absolute top-full left-0 w-[500px] mt-2 bg-[#0f172a] border border-white/10 rounded-lg shadow-xl p-0 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                                <div className="flex justify-between items-center p-3 bg-white/5 border-b border-white/5">
                                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                        <ShieldAlert size={14} className="text-accent" />
                                        Threat Intelligence
                                    </h4>
                                    <button onClick={() => setShowScanner(false)} className="text-xs text-muted-foreground hover:text-white p-1 rounded hover:bg-white/10">
                                        <X size={14} />
                                    </button>
                                </div>

                                <div className="p-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                                    {state.scanResults.length === 0 ? (
                                        <div className="text-center py-4 text-xs text-muted-foreground">No recent scans.</div>
                                    ) : (
                                        state.scanResults.slice(0, 5).map((scan, i) => (
                                            <div key={i} className="mb-3 p-3 bg-white/5 rounded border border-white/5 last:mb-0 hover:bg-white/10 transition-colors">
                                                <div className="flex justify-between items-start mb-1">
                                                    <span className="text-xs font-mono text-blue-300 truncate max-w-[250px]" title={scan.url}>{scan.url}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-mono text-muted-foreground">Score: {scan.score}</span>
                                                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${scan.verdict === 'Safe' ? 'bg-green-500/20 text-green-400'
                                                            : scan.verdict === 'Malicious' ? 'bg-red-500/20 text-red-400'
                                                                : 'bg-yellow-500/20 text-yellow-500'
                                                            }`}>
                                                            {scan.verdict}
                                                        </span>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-muted-foreground leading-relaxed">{scan.explanation}</p>
                                                {scan.indicators.length > 0 && (
                                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                                        {scan.indicators.map((ind, k) => (
                                                            <span key={k} className="text-[9px] bg-black/40 px-1.5 py-0.5 rounded border border-white/5 text-gray-300">
                                                                {ind}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative cursor-pointer group" onClick={() => navigate('/alerts')}>
                            <Bell className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                            {alertCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                            )}
                            {alertCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-black" />
                            )}
                        </div>

                        {/* User Profile Dropdown */}
                        <div className="relative" ref={profileRef}>
                            <div
                                className="flex items-center gap-3 pl-6 border-l border-white/5 cursor-pointer group"
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                title="Account Settings"
                            >
                                <div className="text-right hidden md:block">
                                    <div className="text-sm font-medium group-hover:text-accent transition-colors">{user?.name || 'Analyst'}</div>
                                    <div className="text-xs text-muted-foreground">{user?.role || 'Viewer'}</div>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent to-purple-500 ring-2 ring-white/10 flex items-center justify-center text-white font-bold text-xs uppercase shadow-lg shadow-accent/20">
                                    {user?.name?.charAt(0) || 'U'}
                                </div>
                            </div>

                            {showProfileMenu && (
                                <div className="absolute right-0 top-full mt-2 w-64 bg-[#0f172a] border border-white/10 rounded-lg shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                                    <div className="px-4 py-3 border-b border-white/5 mb-2 bg-white/5">
                                        <p className="text-sm text-white font-bold">{user?.name}</p>
                                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                                    </div>
                                    <button
                                        onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                                        className="w-full text-left px-4 py-2.5 text-sm text-muted-foreground hover:bg-white/5 hover:text-white flex items-center gap-3 transition-colors"
                                    >
                                        <User size={16} /> Account Preferences
                                    </button>
                                    <div className="h-px bg-white/5 my-1 mx-4" />
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 flex items-center gap-3 transition-colors"
                                    >
                                        <LogOut size={16} /> Sign Out
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>
                </header>

                {/* Page Content */}
                <div
                    onClick={() => {
                        // Close menus when clicking content area
                        // setShowProfileMenu(false); 
                        // setShowScanner(false); 
                    }}
                    className="p-8 flex-1 overflow-auto bg-[url('/grid.svg')] bg-fixed"
                >
                    {children}
                </div>
            </main>
        </div>
    );
}

interface NavItemProps {
    icon: ReactNode;
    label: string;
    active?: boolean;
    onClick: () => void;
    badge?: number;
}

function NavItem({ icon, label, active = false, onClick, badge }: NavItemProps) {
    return (
        <div
            onClick={onClick}
            className={`
      flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all duration-200 group
      ${active
                    ? 'bg-accent/10 text-accent border border-accent/20 shadow-[0_0_15px_-5px_var(--accent)]'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }
    `}>
            <div className="flex items-center gap-3">
                <span className={`${active ? 'text-accent' : 'opacity-70 group-hover:text-white transition-colors'}`}>{icon}</span>
                {label}
            </div>
            {(badge !== undefined && badge > 0) && (
                <span className={`text-[10px] font-bold px-1.5 rounded-full ${active ? 'bg-accent text-white' : 'bg-white/10 text-muted-foreground'}`}>
                    {badge}
                </span>
            )}
        </div>
    );
}
