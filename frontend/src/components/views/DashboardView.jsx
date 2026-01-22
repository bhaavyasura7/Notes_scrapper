import React from 'react';
import { FileText, Heart, Tag } from 'lucide-react';
import StatsCard from '../common/StatsCard';
import NoteCard from '../common/NoteCard';

export default function DashboardView({ stats, notes, onNoteClick, onFavorite }) {
    return (
        <div>
            {/* Header Section */}
            <header style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                    Dashboard
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
                    Welcome back! Here’s an overview of your notes.
                </p>
            </header>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '48px' }}>
                <StatsCard
                    title="Total Notes"
                    count={stats.total}
                    icon={FileText}
                    color="var(--card-blue)"
                />
                <StatsCard
                    title="Favorites"
                    count={stats.favorites}
                    icon={Heart}
                    color="var(--card-pink)"
                />
                <StatsCard
                    title="Categories"
                    count={stats.categories}
                    icon={Tag}
                    color="var(--card-yellow)"
                />
            </div>

            {/* Notes Grid */}
            <section>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '24px', fontWeight: 700 }}>
                        Today's Notes
                    </h3>
                </div>

                {notes.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF', backgroundColor: 'var(--bg-card)', borderRadius: '24px', border: '1px solid var(--border-default)' }}>
                        <p>No notes created today.</p>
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
            </section>
        </div>
    );
}
