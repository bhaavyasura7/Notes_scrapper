import { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Link, Type, Tag } from 'lucide-react';

export default function AddNoteModal({ isOpen, onClose, onScrape }) {
    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [subCategory, setSubCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    // Derived: Available sub-categories for selected category
    const availableSubCategories = categories.find(c => c.name === category)?.subCategories || [];

    useEffect(() => {
        if (isOpen) {
            fetchCategories();
        }
    }, [isOpen]);

    const fetchCategories = async () => {
        try {
            const res = await axios.get('/api/categories');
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
                style={{ width: '100%', maxWidth: '500px', backgroundColor: 'white' }}
                onClick={e => e.stopPropagation()}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 600 }}>New Scrape</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                        <X size={24} color="#6B7280" />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#374151' }}>
                            Note Title (Optional)
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Type size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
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

                    <div style={{ marginBottom: '20px', display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#374151' }}>
                                Category
                            </label>
                            <div style={{ position: 'relative' }}>
                                <Tag size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                                <select
                                    className="input-modern"
                                    style={{ paddingLeft: '40px', appearance: 'none' }}
                                    value={category}
                                    onChange={(e) => {
                                        setCategory(e.target.value);
                                        setSubCategory(''); // Reset sub-cat on cat change
                                    }}
                                >
                                    <option value="" disabled>Select</option>
                                    {categories.map(cat => (
                                        <option key={cat._id} value={cat.name}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {availableSubCategories.length > 0 && (
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#374151' }}>
                                    Sub-Category
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <Tag size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
                                    <select
                                        className="input-modern"
                                        style={{ paddingLeft: '40px', appearance: 'none' }}
                                        value={subCategory}
                                        onChange={(e) => setSubCategory(e.target.value)}
                                    >
                                        <option value="">None</option>
                                        {availableSubCategories.map(sub => (
                                            <option key={sub._id} value={sub.name}>{sub.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: '#374151' }}>
                            Article URL <span style={{ color: '#EF4444' }}>*</span>
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Link size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#9CA3AF' }} />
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
