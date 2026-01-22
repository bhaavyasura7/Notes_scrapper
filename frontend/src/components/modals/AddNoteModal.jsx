import { useState, useEffect } from 'react';
import { getCategories } from '../../services/api';
import { X, Link, Type, Tag, ChevronDown, ChevronRight } from 'lucide-react';

export default function AddNoteModal({ isOpen, onClose, onScrape }) {
    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [subCategory, setSubCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    const [expandedCategories, setExpandedCategories] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredCategories = categories.filter(cat => {
        const term = searchTerm.toLowerCase();
        const matchesCategory = cat.name.toLowerCase().includes(term);
        const matchesSubCategory = cat.subCategories?.some(sub => sub.name.toLowerCase().includes(term));
        return matchesCategory || matchesSubCategory;
    });

    const toggleExpand = (id) => {
        if (expandedCategories.includes(id)) {
            setExpandedCategories(expandedCategories.filter(exId => exId !== id));
        } else {
            setExpandedCategories([...expandedCategories, id]);
        }
    };

    useEffect(() => {
        if (isOpen) {
            fetchCategories();
        }
    }, [isOpen]);

    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            setCategories(res.data);
            // Set default if exists
            const defaultCat = res.data.find(c => c.isDefault);
            if (defaultCat) {
                setCategory(defaultCat.name);
            } else if (res.data.length > 0) {
                setCategory(res.data[0].name);
            }
        } catch (err) {
            console.error("Failed to fetch categories", err);
        }
    };

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!url) return;

        setLoading(true);
        await onScrape({ url, title, category, subCategory });
        setLoading(false);
        onClose();
        setUrl('');
        setTitle('');
        setCategory('');
        setSubCategory('');
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 60
        }} onClick={onClose}>
            <div
                className="card-modern"
                style={{ width: '100%', maxWidth: '500px', backgroundColor: 'var(--bg-card)' }}
                onClick={e => e.stopPropagation()}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 600, color: 'var(--text-primary)' }}>New Scrape</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                        <X size={24} color="var(--text-muted)" />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-secondary)' }}>
                            Note Title (Optional)
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Type size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                            <input
                                type="text"
                                className="input-modern"
                                style={{ paddingLeft: '40px' }}
                                placeholder="e.g. My Research on AI"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-secondary)' }}>
                            Category
                        </label>

                        <div style={{ position: 'relative' }}>
                            {/* Dropdown Trigger */}
                            <div
                                className="input-modern"
                                style={{
                                    padding: '10px 12px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    backgroundColor: 'var(--bg-input)'
                                }}
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            >
                                <span style={{ color: category ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                    {category ? (
                                        <>
                                            {category} {subCategory && <span style={{ color: 'var(--text-secondary)' }}> &gt; {subCategory}</span>}
                                        </>
                                    ) : (
                                        "Select Category"
                                    )}
                                </span>
                                <ChevronDown size={16} color="var(--text-muted)" />
                            </div>

                            {/* Dropdown Menu (Absolute) */}
                            {/* Dropdown Menu (Absolute) */}
                            {isDropdownOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: 0,
                                    right: 0,
                                    zIndex: 10,
                                    marginTop: '4px',
                                    border: '1px solid var(--border-default)',
                                    borderRadius: '12px',
                                    backgroundColor: 'var(--bg-card)',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                    maxHeight: '280px',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}>
                                    {/* Search Bar - Sticky */}
                                    <div style={{ padding: '8px', borderBottom: '1px solid var(--border-default)', backgroundColor: 'var(--bg-card)' }}>
                                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                            <input
                                                type="text"
                                                placeholder="Search category..."
                                                autoFocus
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                onClick={(e) => e.stopPropagation()}
                                                style={{
                                                    width: '100%',
                                                    padding: '8px 12px 8px 30px',
                                                    fontSize: '13px',
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border-default)',
                                                    outline: 'none',
                                                    backgroundColor: 'var(--bg-input)',
                                                    color: 'var(--text-primary)'
                                                }}
                                            />
                                            <div style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Scrollable List */}
                                    <div style={{ overflowY: 'auto', flex: 1 }}>
                                        {filteredCategories.length > 0 ? (
                                            filteredCategories.map(cat => {
                                                const isSelected = category === cat.name && !subCategory;
                                                const hasSubcats = cat.subCategories && cat.subCategories.length > 0;
                                                // Always expand if searching matches children, otherwise use manual expand state
                                                const isSearchMatch = searchTerm && cat.subCategories.some(sub => sub.name.toLowerCase().includes(searchTerm.toLowerCase()));
                                                const isExpanded = expandedCategories.includes(cat._id) || isSearchMatch;

                                                return (
                                                    <div key={cat._id} style={{ borderBottom: '1px solid var(--border-default)' }}>
                                                        <div
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                padding: '10px 12px',
                                                                cursor: 'pointer',
                                                                backgroundColor: isSelected ? 'var(--bg-input)' : 'transparent',
                                                                color: isSelected ? 'var(--color-primary)' : 'var(--text-primary)'
                                                            }}
                                                            onClick={() => {
                                                                setCategory(cat.name);
                                                                setSubCategory('');
                                                                setIsDropdownOpen(false); // Close on selection
                                                                setSearchTerm('');
                                                            }}
                                                        >
                                                            {/* Expand Toggle (Independent) */}
                                                            {hasSubcats ? (
                                                                <div
                                                                    style={{
                                                                        marginRight: '8px',
                                                                        cursor: 'pointer',
                                                                        width: '24px', height: '24px',
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                        borderRadius: '4px',
                                                                        backgroundColor: 'var(--bg-input)'
                                                                    }}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        toggleExpand(cat._id);
                                                                    }}
                                                                >
                                                                    {isExpanded ? <ChevronDown size={14} color="var(--text-secondary)" /> : <ChevronRight size={14} color="var(--text-secondary)" />}
                                                                </div>
                                                            ) : (
                                                                <div style={{ width: '32px' }}></div>
                                                            )}

                                                            <span style={{ flex: 1, fontWeight: 500 }}>{cat.name}</span>
                                                            {isSelected && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>}
                                                        </div>

                                                        {/* Sub Categories */}
                                                        {hasSubcats && isExpanded && (
                                                            <div style={{ backgroundColor: 'rgba(0,0,0,0.02)', borderTop: '1px solid var(--border-default)' }}>
                                                                {cat.subCategories
                                                                    .filter(sub => !searchTerm || sub.name.toLowerCase().includes(searchTerm.toLowerCase()) || cat.name.toLowerCase().includes(searchTerm.toLowerCase()))
                                                                    .map(sub => {
                                                                        const isSubSelected = category === cat.name && subCategory === sub.name;
                                                                        return (
                                                                            <div
                                                                                key={sub._id}
                                                                                style={{
                                                                                    padding: '8px 12px 8px 54px',
                                                                                    cursor: 'pointer',
                                                                                    color: isSubSelected ? 'var(--color-primary)' : 'var(--text-secondary)',
                                                                                    fontSize: '14px',
                                                                                    backgroundColor: isSubSelected ? 'var(--bg-input)' : 'transparent',
                                                                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                                                                                }}
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    setCategory(cat.name);
                                                                                    setSubCategory(sub.name);
                                                                                    setIsDropdownOpen(false); // Close on selection
                                                                                    setSearchTerm('');
                                                                                }}
                                                                            >
                                                                                <span>{sub.name}</span>
                                                                                {isSubSelected && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>}
                                                                            </div>
                                                                        );
                                                                    })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                                                No matches found.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-secondary)' }}>
                            Article URL <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Link size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                            <input
                                type="url"
                                className="input-modern"
                                style={{ paddingLeft: '40px' }}
                                placeholder="https://example.com/article..."
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '10px 20px',
                                borderRadius: '12px',
                                border: '1px solid #E5E7EB',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                                fontWeight: 500
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Starting...' : 'Start Scraping'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
