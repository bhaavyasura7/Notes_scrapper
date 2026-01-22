import { LayoutDashboard, FileText, Heart, Tag, Settings, Search } from 'lucide-react';

export default function Sidebar({ activeTab, onTabChange, searchQuery, setSearchQuery }) {
    const menuItems = [
        { id: 'dashboard', label: 'dashboard', icon: LayoutDashboard },
        { id: 'all', label: 'All notes', icon: FileText },
        { id: 'favorites', label: 'Favorites', icon: Heart },
        { id: 'categories', label: 'Categories', icon: Tag },
    ];

    return (
        <aside style={{
            width: '280px',
            backgroundColor: 'var(--bg-sidebar)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 48px)', // Full viewport height minus top/bottom margins
            position: 'sticky',
            top: '24px', // Floating offset from top
            marginLeft: '24px', // Offset from left edge
            marginRight: '0px',
            marginTop: '24px',
            marginBottom: '24px',
            borderRadius: '24px', // Rounded corners
            border: '1px solid var(--border-default)', // Definition
            boxShadow: '0 8px 32px rgba(0,0,0,0.04)', // Stronger shadow for floating effect
            color: 'var(--text-primary)',
            overflow: 'hidden' // Ensure content doesn't spill out of rounded corners
        }}>
            {/* Logo */}
            <div style={{ marginBottom: '40px', paddingLeft: '8px' }}>
                <h1 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                    <span style={{ fontSize: '28px', lineHeight: 1 }}>✒️</span>
                    FloatNote
                </h1>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', paddingLeft: '38px', marginTop: '-4px' }}>
                    Your Digital Notebook
                </p>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: '40px' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        className="input-modern"
                        placeholder="Search notes..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            backgroundColor: 'var(--bg-input)',
                            color: 'var(--text-primary)',
                            border: 'none',
                            borderRadius: '12px',
                            paddingLeft: '40px'
                        }}
                    />
                </div>
            </div>

            {/* Menu */}
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                fontSize: '16px',
                                fontWeight: isActive ? 600 : 500,
                                color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                                textAlign: 'left',
                                position: 'relative'
                            }}
                        >
                            <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                            <span style={{ flex: 1 }}>{item.label}</span>
                            {item.badge && (
                                <span style={{
                                    backgroundColor: 'var(--bg-app)',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)'
                                }}>
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    )
                })}
            </nav>

            {/* Settings at Bottom */}
            <div>
                <button
                    onClick={() => onTabChange('settings')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        backgroundColor: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: '12px',
                        fontSize: '16px',
                        fontWeight: 500,
                        color: activeTab === 'settings' ? 'var(--color-primary)' : 'var(--text-secondary)',
                        width: '100%',
                        textAlign: 'left'
                    }}
                >
                    <Settings size={20} />
                    Settings
                </button>
            </div>
        </aside>
    );
}
