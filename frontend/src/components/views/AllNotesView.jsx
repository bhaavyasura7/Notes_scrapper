import React from 'react';
import { Sparkles } from 'lucide-react';
import NoteCard from '../common/NoteCard';

export default function AllNotesView({
    notes,
    loading,
    searchQuery,
    categories,
    activeCategory,
    setCategoryFilter,
    activeSubCategory,
    setSubCategoryFilter,
    filterDate,
    setFilterDate,
    sortOrder,
    setSortOrder,
    onNoteClick,
    onFavorite
}) {
    return (
        <div>
            {/* Header & Filters */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                <h3 style={{ fontSize: '24px', fontWeight: 700 }}>All Notes</h3>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <input
                        type="date"
                        className="input-modern"
                        style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '8px', border: '1px solid var(--border-default)' }}
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                    />
                    <select
                        className="input-modern"
                        style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '8px', border: '1px solid var(--border-default)', cursor: 'pointer' }}
                        value={activeCategory}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="">All Categories</option>
                        {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                    </select>

                    {activeCategory && categories.find(c => c.name === activeCategory)?.subCategories?.length > 0 && (
                        <select
                            className="input-modern"
                            style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '8px', border: '1px solid var(--border-default)', cursor: 'pointer' }}
                            value={activeSubCategory}
                            onChange={(e) => setSubCategoryFilter(e.target.value)}
                        >
                            <option value="">All Sub-cats</option>
                            {categories.find(c => c.name === activeCategory).subCategories.map(sc => (
                                <option key={sc._id} value={sc.name}>{sc.name}</option>
                            ))}
                        </select>
                    )}

                    {filterDate && (
                        <button
                            onClick={() => setFilterDate('')}
                            style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                        >
                            Clear
                        </button>
                    )}
                    <select
                        className="input-modern"
                        style={{ padding: '8px 12px', fontSize: '14px', cursor: 'pointer', borderRadius: '8px', border: '1px solid var(--border-default)' }}
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                    >
                        <option value="desc">Newest First</option>
                        <option value="asc">Oldest First</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    <Sparkles className="animate-spin" size={32} style={{ marginBottom: '16px', color: 'var(--color-primary)' }} />
                    <p>Analyzing new content...</p>
                </div>
            ) : notes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-card)', borderRadius: '24px', border: '1px solid var(--border-default)' }}>
                    <p>
                        {searchQuery
                            ? `No notes found matching "${searchQuery}"`
                            : 'Add a new note to start.'
                        }
                    </p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                    {notes.map(note => (
                        <NoteCard
                            key={note._id || note.noteId}
                            note={note}
                            onClick={() => onNoteClick(note)}
                            onFavorite={(e) => onFavorite(e, note)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
