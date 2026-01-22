import { Star, MoreHorizontal, ExternalLink, Calendar } from 'lucide-react';

export default function NoteCard({ note, onClick, onFavorite }) {
    const date = new Date(note.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    let hostname = 'Note';
    try {
        if (note.sourceUrl) {
            hostname = new URL(note.sourceUrl).hostname.replace('www.', '');
        }
    } catch (e) {
        console.warn("Invalid source URL:", note.sourceUrl);
        hostname = 'Invalid Link';
    }

    return (
        <div
            className="card-modern"
            onClick={onClick}
            style={{
                cursor: 'pointer',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '260px',
                position: 'relative',
                transition: 'all 0.2s ease',
                backgroundColor: 'var(--bg-card)'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
        >
            {/* Header */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, lineHeight: 1.4, maxWidth: '85%', color: 'var(--text-primary)' }}>
                        {note.title || note.aiTitle || "Untitled Note"}
                    </h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                console.log("Button clicked!");
                                onFavorite(e);
                            }}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px',
                                position: 'relative',
                                zIndex: 10,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                                transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-input)'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            title={note.favorite ? "Remove from Favorites" : "Add to Favorites"}
                        >
                            <Star size={18} color={note.favorite ? "var(--status-favorite)" : "var(--text-muted)"} fill={note.favorite ? "var(--status-favorite)" : "none"} />
                        </button>
                    </div>
                </div>

                {/* Tags & Link */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-secondary)',
                        borderRadius: '6px',
                        padding: '4px 8px',
                        fontSize: '11px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                    }}>
                        {note.category || 'Personal'}
                        {note.subCategory && <span style={{ opacity: 0.7 }}> / {note.subCategory}</span>}
                    </span>

                    {note.sourceUrl && (
                        <a href={note.sourceUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: 'var(--accent-blue)',
                            backgroundColor: 'var(--bg-accent-blue-dim)',
                            padding: '4px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 500,
                            textDecoration: 'none',
                        }}>
                            <ExternalLink size={10} /> {hostname}
                        </a>
                    )}
                </div>

                {/* Preview */}
                <p style={{
                    fontSize: '14px',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.6',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    marginBottom: '16px'
                }}>
                    {note.summary || note.rawContent || "No content details available..."}
                </p>
            </div>

            {/* Footer */}
            <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '6px',
                marginTop: 'auto',
                paddingTop: '16px',
                borderTop: '1px solid var(--border-default)',
                color: 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: 500
            }}>
                <Calendar size={14} />
                {date}
            </div>
        </div>
    );
}
