import React from 'react';
import { Sparkles, FileText, Image as ImageIcon, PenLine, Save, Trash2, X, ExternalLink } from 'lucide-react';

export default function NoteDetailModal({
    selectedNote,
    onClose,
    onDelete,
    onDeleteImage,
    userNoteInput,
    setUserNoteInput,
    onSaveUserNote,
    setPopupImage
}) {
    if (!selectedNote) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 50,
            padding: '32px'
        }} onClick={onClose}>
            <div
                className="card-modern"
                style={{
                    width: '100%',
                    maxWidth: '1000px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    padding: '40px',
                    position: 'relative',
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-default)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '24px',
                        right: '24px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--text-muted)'
                    }}
                >
                    <X size={24} />
                </button>

                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <span style={{
                            backgroundColor: 'var(--bg-input)',
                            padding: '4px 12px',
                            borderRadius: '16px',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: 'var(--text-primary)'
                        }}>
                            {selectedNote.category || 'General'}
                            {selectedNote.subCategory && <span style={{ opacity: 0.7 }}> / {selectedNote.subCategory}</span>}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                            {new Date(selectedNote.createdAt).toLocaleString()}
                        </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h2 style={{ fontSize: '28px', marginBottom: '8px', flex: 1, color: 'var(--text-primary)' }}>
                            {selectedNote.title || selectedNote.aiTitle || selectedNote.sourceUrl}
                        </h2>
                        <button
                            onClick={(e) => onDelete(e, selectedNote._id || selectedNote.noteId)}
                            style={{
                                color: 'var(--status-favorite)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <Trash2 size={18} /> Delete
                        </button>
                    </div>

                    {selectedNote.sourceUrl && (
                        <a href={selectedNote.sourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 500 }}>
                            Visit Source <ExternalLink size={14} />
                        </a>
                    )}
                </div>

                <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
                    {/* Left Column: Summary & Content */}
                    <div>
                        <section style={{ marginBottom: '32px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                                <Sparkles size={20} color="var(--color-primary)" /> Executive Summary
                            </h3>
                            <p style={{ fontSize: '16px', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
                                {selectedNote.summary}
                            </p>
                        </section>

                        <section style={{ marginBottom: '32px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                                <FileText size={20} color="var(--color-primary)" /> Key Points
                            </h3>
                            <ul style={{ paddingLeft: '20px', fontSize: '16px', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
                                {selectedNote.keyPoints?.map((point, i) => (
                                    <li key={i} style={{ marginBottom: '8px' }}>{point}</li>
                                ))}
                            </ul>
                        </section>

                        <section style={{ marginBottom: '32px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                                <FileText size={20} color="var(--color-primary)" /> Original Scraped Content
                            </h3>
                            <div style={{
                                fontSize: '15px',
                                lineHeight: '1.8',
                                color: 'var(--text-secondary)',
                                whiteSpace: 'pre-wrap',
                                backgroundColor: 'var(--bg-input)',
                                padding: '20px',
                                borderRadius: '12px',
                                border: '1px solid var(--border-default)',
                                maxHeight: '400px',
                                overflowY: 'auto'
                            }}>
                                {(() => {
                                    if (!selectedNote.rawContent) return "No content available.";

                                    let content = selectedNote.rawContent;
                                    const highlights = selectedNote.keyPoints || [];
                                    let parts = [content];

                                    highlights.forEach(highlight => {
                                        if (!highlight || highlight.length < 5) return;

                                        const newParts = [];
                                        parts.forEach(part => {
                                            if (typeof part !== 'string') {
                                                newParts.push(part);
                                                return;
                                            }

                                            const escapedHighlight = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                            const regex = new RegExp(`(${escapedHighlight})`, 'gi');

                                            const splitPart = part.split(regex);
                                            splitPart.forEach(subPart => {
                                                if (subPart.toLowerCase() === highlight.toLowerCase()) {
                                                    newParts.push(
                                                        <span key={Math.random()} style={{ backgroundColor: 'var(--card-yellow)', color: 'var(--text-primary)' }}>
                                                            {subPart}
                                                        </span>
                                                    );
                                                } else {
                                                    newParts.push(subPart);
                                                }
                                            });
                                        });
                                        parts = newParts;
                                    });

                                    return parts;
                                })()}
                            </div>
                        </section>

                        <section>
                            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                                <ImageIcon size={20} color="var(--color-primary)" /> Analyzed Images
                            </h3>
                            {selectedNote.images && selectedNote.images.length > 0 ? (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                                    {selectedNote.images.map((img, i) => (
                                        <div key={img._id || i} style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-default)', position: 'relative', group: 'group' }}>
                                            <div className="group-hover:opacity-100" style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 10, display: 'flex', gap: '4px' }}>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onDeleteImage(selectedNote._id || selectedNote.noteId, img._id); }}
                                                    style={{
                                                        backgroundColor: 'rgba(255,255,255,0.9)',
                                                        borderRadius: '50%',
                                                        padding: '6px',
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                        color: '#EF4444',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                    }}
                                                    title="Delete Image"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                            <img
                                                src={img.url}
                                                alt={img.altText}
                                                style={{ width: '100%', height: '140px', objectFit: 'cover', cursor: 'zoom-in' }}
                                                onClick={() => setPopupImage(img)}
                                            />
                                            <div style={{ padding: '12px', fontSize: '12px', color: 'var(--text-secondary)', backgroundColor: 'var(--bg-input)' }}>
                                                {img.explanation}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No images extracted.</p>
                            )}
                        </section>
                    </div>

                    {/* Right Column: User Notes & Meta */}
                    <div>
                        <div style={{
                            backgroundColor: 'var(--bg-input)',
                            border: '1px solid var(--border-default)',
                            borderRadius: '16px',
                            padding: '24px'
                        }}>
                            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <PenLine size={18} color="var(--color-primary)" /> Personal Notes
                            </h3>
                            <textarea
                                style={{
                                    width: '100%',
                                    minHeight: '150px',
                                    marginBottom: '16px',
                                    backgroundColor: 'var(--bg-card)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--border-default)',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    outline: 'none',
                                    fontSize: '14px',
                                    fontFamily: 'inherit',
                                    resize: 'vertical'
                                }}
                                placeholder="Add your thoughts..."
                                value={userNoteInput}
                                onChange={(e) => setUserNoteInput(e.target.value)}
                            />
                            <button
                                onClick={onSaveUserNote}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    backgroundColor: '#F97316',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Save size={16} /> Save Note
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
