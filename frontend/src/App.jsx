import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { FileText, Heart, Tag, Sparkles, X, ExternalLink, Image as ImageIcon, PenLine, Save, Trash2, Plus, Moon, Sun } from 'lucide-react';

/* Components */
import Sidebar from './components/Sidebar';
import StatsCard from './components/StatsCard';
import NoteCard from './components/NoteCard';
import AddNoteModal from './components/AddNoteModal';
import CategoriesView from './components/CategoriesView';
import ConfirmationModal from './components/ConfirmationModal';

// Configure Axios base URL
axios.defaults.baseURL = 'http://localhost:5000';

function App() {
    const [searchParams, setSearchParams] = useSearchParams();

    // State backed by URL
    const activeTab = searchParams.get('tab') || 'dashboard';
    const activeCategory = searchParams.get('cat') || '';
    const activeSubCategory = searchParams.get('subCat') || '';

    const [categories, setCategories] = useState([]);

    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    // userNoteInput needs to stay local state
    const [userNoteInput, setUserNoteInput] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [sortOrder, setSortOrder] = useState('desc');
    const [popupImage, setPopupImage] = useState(null);

    // Modal State
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        isDanger: false
    });

    // Derived selectedNote
    const selectedNoteId = searchParams.get('noteId');
    const selectedNote = useMemo(() => {
        if (!selectedNoteId) return null;
        // Search by both _id and noteId for compatibility
        return notes.find(n => n._id === selectedNoteId || n.noteId === selectedNoteId) || null;
    }, [notes, selectedNoteId]);

    // Helpers to update URL state
    const setActiveTab = (tab) => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.set('tab', tab);
            return newParams;
        });
    };

    const setSelectedNote = (note) => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            if (note) {
                newParams.set('noteId', note._id || note.noteId);
            } else {
                newParams.delete('noteId');
            }
            return newParams;
        });
    };

    const setSubCategoryFilter = (subCat) => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            if (subCat) newParams.set('subCat', subCat);
            else newParams.delete('subCat');
            return newParams;
        });
    };

    const setCategoryFilter = (cat) => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            if (cat) newParams.set('cat', cat);
            else newParams.delete('cat');
            // Reset sub-cat when changing cat
            newParams.delete('subCat');
            return newParams;
        });
    };

    // Fetch Notes & Categories on Load
    useEffect(() => {
        fetchNotes();
        axios.get('/api/categories').then(res => setCategories(res.data)).catch(err => console.error(err));

        // Check for dark mode preference
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            // Optional: Auto-detect or load from localStorage
        }
    }, []);

    // Sync user note input with selected note
    useEffect(() => {
        if (selectedNote) {
            setUserNoteInput(selectedNote.userNote || '');
        }
    }, [selectedNote]);

    // Auto-refresh for pending notes
    useEffect(() => {
        const hasPendingNotes = notes.some(note => note.status === 'pending');
        let intervalId;

        if (hasPendingNotes) {
            intervalId = setInterval(() => {
                // Silently fetch to update state
                fetchNotes();
            }, 3000); // Poll every 3 seconds
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [notes]);

    const fetchNotes = async () => {
        try {
            const res = await axios.get('/api/notes');
            setNotes(res.data);
        } catch (err) {
            console.error("Failed to fetch notes", err);
        }
    };

    const handleDelete = (e, id) => {
        if (e) e.stopPropagation();

        setConfirmModal({
            isOpen: true,
            title: 'Delete Note',
            message: 'Are you sure you want to delete this note? This action cannot be undone.',
            isDanger: true,
            onConfirm: async () => {
                try {
                    await axios.delete(`/api/notes/${id}`);
                    setNotes(previousNotes => previousNotes.filter(n => n._id !== id && n.noteId !== id));
                    if (selectedNote && (selectedNote._id === id || selectedNote.noteId === id)) {
                        setSelectedNote(null);
                    }
                    toast.success("Note deleted successfully");
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (err) {
                    console.error("Failed to delete note", err);
                    toast.error("Failed to delete note");
                }
            }
        });
    };

    const handleScrape = async (dataOrEvent) => {
        let urlToScrape = '';
        let titleToScrape = '';
        let categoryToScrape = '';

        if (dataOrEvent.preventDefault) {
            dataOrEvent.preventDefault();
            return;
        } else {
            urlToScrape = dataOrEvent.url;
            titleToScrape = dataOrEvent.title;
            categoryToScrape = dataOrEvent.category;
        }

        if (!urlToScrape) return;

        setLoading(true);
        // Toast is promise-based for loading state
        const scrapePromise = axios.post('/api/notes/scrape', {
            url: urlToScrape,
            title: titleToScrape,
            category: categoryToScrape
        });

        toast.promise(scrapePromise, {
            loading: 'Scraping content...',
            success: 'Scraping started!',
            error: 'Failed to start scraping'
        });

        try {
            await scrapePromise;
            await fetchNotes();
            setActiveTab('all');
        } catch (err) {
            console.error(err);
            // Error handled by toast
        } finally {
            setLoading(false);
        }
    };

    const handleSaveUserNote = async () => {
        if (!selectedNote) return;

        try {
            const res = await axios.put(`/api/notes/${selectedNote._id || selectedNote.noteId}`, {
                userNote: userNoteInput
            });
            const updatedNote = res.data;
            setSelectedNote(updatedNote);
            setNotes(prev => prev.map(n =>
                (n._id === updatedNote._id) ? updatedNote : n
            ));
            toast.success("Note saved!");
        } catch (err) {
            console.error("Failed to save note", err);
            toast.error("Failed to save note");
        }
    };

    const handleToggleFavorite = async (e, note) => {
        e.stopPropagation();
        try {
            const id = note._id || note.noteId;
            const res = await axios.put(`/api/notes/${id}/favorite`);
            const updatedNote = res.data;

            setNotes(prev => prev.map(n =>
                (n._id === id || n.noteId === id) ? { ...n, favorite: updatedNote.favorite } : n
            ));
        } catch (err) {
            console.error("Failed to toggle favorite", err);
        }
    };

    // Derived State
    const stats = {
        total: notes.length,
        favorites: notes.filter(n => n.favorite).length || 0,
        categories: new Set(notes.map(n => n.category).filter(Boolean)).size
    };



    const handleDeleteImage = async (noteId, imageId) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Image',
            message: 'Are you sure you want to delete this image?',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await axios.delete(`/api/notes/${noteId}/images/${imageId}`);
                    const updatedNote = res.data;

                    // Update selected note
                    setSelectedNote(updatedNote);

                    // Update notes list
                    setNotes(prev => prev.map(n =>
                        (n._id === noteId) ? updatedNote : n
                    ));

                    // If the deleted image was open in popup, close it
                    if (popupImage && popupImage._id === imageId) {
                        setPopupImage(null);
                    }
                    toast.success("Image deleted");
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (err) {
                    console.error("Failed to delete image", err);
                    toast.error("Failed to delete image");
                }
            }
        });
    };

    // Filtering Logic
    const getFilteredNotes = () => {
        let currentNotes = notes;

        // 1. Tab Filtering
        switch (activeTab) {
            case 'favorites':
                currentNotes = currentNotes.filter(n => n.favorite === true);
                break;
            case 'categories':
                // No special filtering for now, just all
                break;
            case 'dashboard':
                // Filter for Today's notes
                const today = new Date().toDateString();
                currentNotes = currentNotes.filter(n => new Date(n.createdAt).toDateString() === today);
                break;
            case 'all':
            default:
                break;
        }

        if (activeCategory) {
            currentNotes = currentNotes.filter(n => n.category === activeCategory);
        }

        // 1.5 Sub-category Filtering (if applicable)
        if (activeSubCategory) {
            currentNotes = currentNotes.filter(n => n.subCategory === activeSubCategory);
        }

        // 2. Search Filtering
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            currentNotes = currentNotes.filter(note => {
                const title = (note.title || note.aiTitle || '').toLowerCase();
                const content = (note.summary || '').toLowerCase();
                const category = (note.category || '').toLowerCase();
                return title.includes(query) || content.includes(query) || category.includes(query);
            });
        }

        // 3. Date Filtering (Custom)
        if (filterDate && activeTab === 'all') {
            const selectedDate = new Date(filterDate).toDateString();
            currentNotes = currentNotes.filter(n => new Date(n.createdAt).toDateString() === selectedDate);
        }

        // 4. Sorting
        currentNotes.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });

        return currentNotes;
    };

    const filteredNotes = getFilteredNotes();

    const renderContent = () => {
        if (activeTab === 'categories') {
            return <CategoriesView />;
        }

        if (activeTab === 'settings') {
            return (
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>Settings</h2>
                    <p style={{ color: '#4B5563', marginBottom: '32px' }}>Manage your preferences and application settings.</p>

                    <div className="card-modern" style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Appearance</h3>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #F3F4F6' }}>
                            <span>Theme Mode</span>
                            <div style={{ display: 'flex', gap: '8px', padding: '4px', backgroundColor: '#F3F4F6', borderRadius: '8px' }}>
                                <button aria-label="Light Mode" style={{ padding: '8px', borderRadius: '6px', border: 'none', backgroundColor: 'white', boxShadow: '0 1px 2px rgba(0,0,0,0.1)', cursor: 'pointer' }}><Sun size={16} /></button>
                                <button aria-label="Dark Mode" style={{ padding: '8px', borderRadius: '6px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer' }}><Moon size={16} /></button>
                            </div>
                        </div>
                    </div>

                    <div className="card-modern">
                        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Data Management</h3>
                        <button
                            className="btn-primary"
                            style={{ backgroundColor: '#EF4444', alignItems: 'center', gap: '8px' }}
                            onClick={() => {
                                if (window.confirm('Clear all local data?')) alert('Data cleared (Simulated)');
                            }}
                        >
                            <Trash2 size={16} /> Clear All Data
                        </button>
                    </div>
                </div>
            )
        }

        return (
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                {/* Header Section */}
                <header style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>
                        {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                    </h2>
                    <p style={{ color: '#4B5563', fontSize: '16px' }}>
                        {activeTab === 'dashboard' ? "Welcome back! Here’s an overview of your notes." : `Viewing ${activeTab} content.`}
                    </p>
                </header>

                {/* Stats Row - Only on Dashboard */}
                {activeTab === 'dashboard' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '48px' }}>
                        <StatsCard
                            title="Total Notes"
                            count={stats.total}
                            icon={FileText}
                            color="#A5F3FC"
                        />
                        <StatsCard
                            title="Favorites"
                            count={stats.favorites}
                            icon={Heart}
                            color="#FECACA"
                        />
                        <StatsCard
                            title="Categories"
                            count={stats.categories}
                            icon={Tag}
                            color="#FEF08A"
                        />
                    </div>
                )}

                {/* Notes Grid */}
                <section>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                        <h3 style={{ fontSize: '24px', fontWeight: 700 }}>
                            {activeTab === 'dashboard' ? "Today's Notes" : 'All Notes'}
                        </h3>

                        {activeTab === 'all' && (
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <input
                                    type="date"
                                    className="input-modern"
                                    style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '8px', border: '1px solid #E5E7EB' }}
                                    value={filterDate}
                                    onChange={(e) => setFilterDate(e.target.value)}
                                />
                                <select
                                    className="input-modern"
                                    style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '8px', border: '1px solid #E5E7EB', cursor: 'pointer' }}
                                    value={activeCategory}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                                </select>

                                {activeCategory && categories.find(c => c.name === activeCategory)?.subCategories?.length > 0 && (
                                    <select
                                        className="input-modern"
                                        style={{ padding: '8px 12px', fontSize: '14px', borderRadius: '8px', border: '1px solid #E5E7EB', cursor: 'pointer' }}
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
                                    style={{ padding: '8px 12px', fontSize: '14px', cursor: 'pointer', borderRadius: '8px', border: '1px solid #E5E7EB' }}
                                    value={sortOrder}
                                    onChange={(e) => setSortOrder(e.target.value)}
                                >
                                    <option value="desc">Newest First</option>
                                    <option value="asc">Oldest First</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#6B7280' }}>
                            <Sparkles className="animate-spin" size={32} style={{ marginBottom: '16px', color: 'var(--color-primary)' }} />
                            <p>Analyzing new content...</p>
                        </div>
                    ) : filteredNotes.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF', backgroundColor: '#fff', borderRadius: '24px' }}>
                            <p>
                                {searchQuery
                                    ? `No notes found matching "${searchQuery}"`
                                    : activeTab === 'favorites'
                                        ? 'Mark some as favorite!'
                                        : activeTab === 'dashboard'
                                            ? "No notes created today."
                                            : 'Add a new note to start.'
                                }
                            </p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                            {/* Slice for dashboard, show all for others */}
                            {filteredNotes.map(note => (
                                <NoteCard
                                    key={note._id || note.noteId}
                                    note={note}
                                    onClick={() => setSelectedNote(note)}
                                    onFavorite={(e) => handleToggleFavorite(e, note)}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        );
    };



    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
            <Sidebar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
            />

            <main style={{ flex: 1, padding: '32px', overflowY: 'auto', height: '100vh', position: 'relative' }}>
                {renderContent()}
            </main>

            {/* Floating Action Button (FAB) */}
            <button
                onClick={() => setIsModalOpen(true)}
                style={{
                    position: 'fixed',
                    bottom: '40px',
                    right: '40px',
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: '#FF9F66',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)',
                    cursor: 'pointer',
                    color: 'white',
                    zIndex: 40,
                    transition: 'transform 0.2s'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                title="Add New Note"
            >
                <Plus size={32} />
            </button>


            {/* Detailed Modal */}
            {selectedNote && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.4)', // Softer overlay
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 50,
                    padding: '32px'
                }} onClick={() => setSelectedNote(null)}>
                    <div
                        className="card-modern"
                        style={{
                            width: '100%',
                            maxWidth: '1000px',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            padding: '40px',
                            position: 'relative',
                            backgroundColor: '#FFFFFF'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setSelectedNote(null)}
                            style={{
                                position: 'absolute',
                                top: '24px',
                                right: '24px',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: '#9CA3AF'
                            }}
                        >
                            <X size={24} />
                        </button>

                        <div style={{ marginBottom: '32px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                                <span style={{
                                    backgroundColor: '#FEF08A',
                                    padding: '4px 12px',
                                    borderRadius: '16px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: '#854D0E'
                                }}>
                                    {selectedNote.category || 'General'}
                                </span>
                                <span style={{ color: '#9CA3AF', fontSize: '14px' }}>
                                    {new Date(selectedNote.createdAt).toLocaleString()}
                                </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h2 style={{ fontSize: '28px', marginBottom: '8px', flex: 1 }}>
                                    {selectedNote.title || selectedNote.aiTitle || selectedNote.sourceUrl}
                                </h2>
                                <button
                                    onClick={(e) => handleDelete(e, selectedNote._id || selectedNote.noteId)}
                                    style={{
                                        color: '#EF4444',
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
                                    <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Sparkles size={20} color="#FF9F66" /> Executive Summary
                                    </h3>
                                    <p style={{ fontSize: '16px', lineHeight: '1.8', color: '#374151' }}>
                                        {selectedNote.summary}
                                    </p>
                                </section>

                                <section style={{ marginBottom: '32px' }}>
                                    <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FileText size={20} color="#FF9F66" /> Key Points
                                    </h3>
                                    <ul style={{ paddingLeft: '20px', fontSize: '16px', lineHeight: '1.8', color: '#374151' }}>
                                        {selectedNote.keyPoints?.map((point, i) => (
                                            <li key={i} style={{ marginBottom: '8px' }}>{point}</li>
                                        ))}
                                    </ul>
                                </section>

                                <section style={{ marginBottom: '32px' }}>
                                    <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FileText size={20} color="#FF9F66" /> Original Scraped Content
                                    </h3>
                                    <div style={{
                                        fontSize: '15px',
                                        lineHeight: '1.8',
                                        color: '#4B5563',
                                        whiteSpace: 'pre-wrap',
                                        backgroundColor: '#F9FAFB',
                                        padding: '20px',
                                        borderRadius: '12px',
                                        border: '1px solid #E5E7EB',
                                        maxHeight: '400px',
                                        overflowY: 'auto'
                                    }}>
                                        {(() => {
                                            if (!selectedNote.rawContent) return "No content available.";

                                            let content = selectedNote.rawContent;
                                            // Handle potential null/empty keyPoints
                                            const highlights = selectedNote.keyPoints || [];

                                            // Simple split/join approach for highlighting
                                            // Note: This matches exact strings. Functional for this use case.
                                            let parts = [content];

                                            highlights.forEach(highlight => {
                                                if (!highlight || highlight.length < 5) return; // Skip very short highlights

                                                const newParts = [];
                                                parts.forEach(part => {
                                                    if (typeof part !== 'string') {
                                                        newParts.push(part);
                                                        return;
                                                    }

                                                    // Escape regex special characters in highlight
                                                    const escapedHighlight = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                                    const regex = new RegExp(`(${escapedHighlight})`, 'gi');

                                                    const splitPart = part.split(regex);
                                                    splitPart.forEach(subPart => {
                                                        if (subPart.toLowerCase() === highlight.toLowerCase()) {
                                                            newParts.push(
                                                                <span key={Math.random()} style={{ backgroundColor: '#FEF08A', color: '#854D0E' }}>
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
                                    <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <ImageIcon size={20} color="#FF9F66" /> Analyzed Images
                                    </h3>
                                    {selectedNote.images && selectedNote.images.length > 0 ? (
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                                            {selectedNote.images.map((img, i) => (
                                                <div key={img._id || i} style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #E5E7EB', position: 'relative', group: 'group' }}>
                                                    <div className="group-hover:opacity-100" style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 10, display: 'flex', gap: '4px' }}>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteImage(selectedNote._id || selectedNote.noteId, img._id); }}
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
                                                    <div style={{ padding: '12px', fontSize: '12px', color: '#6B7280', backgroundColor: '#F9FAFB' }}>
                                                        {img.explanation}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p style={{ color: '#9CA3AF', fontStyle: 'italic' }}>No images extracted.</p>
                                    )}
                                </section>
                            </div>

                            {/* Right Column: User Notes & Meta */}
                            <div>
                                <div style={{
                                    backgroundColor: '#FFF7ED', // Light orange tint
                                    border: '1px solid #FED7AA',
                                    borderRadius: '16px',
                                    padding: '24px'
                                }}>
                                    <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', color: '#9A3412', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <PenLine size={18} /> Personal Notes
                                    </h3>
                                    <textarea
                                        style={{
                                            width: '100%',
                                            minHeight: '150px',
                                            marginBottom: '16px',
                                            backgroundColor: 'white',
                                            border: '1px solid #FDBA74',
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
                                        onClick={handleSaveUserNote}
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
            )}

            {/* Add Note Modal */}
            <AddNoteModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onScrape={handleScrape}
            />

            {/* Image Popup / Lightbox */}
            {popupImage && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.9)',
                        zIndex: 60,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '40px'
                    }}
                    onClick={() => setPopupImage(null)}
                >
                    <button
                        onClick={() => setPopupImage(null)}
                        style={{
                            position: 'absolute',
                            top: '24px',
                            right: '24px',
                            background: 'none',
                            border: 'none',
                            color: 'white',
                            cursor: 'pointer'
                        }}
                    >
                        <X size={32} />
                    </button>
                    <img
                        src={popupImage.url}
                        alt={popupImage.altText}
                        style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain',
                            borderRadius: '4px'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    />
                    {popupImage.explanation && (
                        <div style={{
                            position: 'absolute',
                            bottom: '40px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            backgroundColor: 'rgba(0,0,0,0.7)',
                            padding: '12px 24px',
                            borderRadius: '24px',
                            color: 'white',
                            fontSize: '14px',
                            maxWidth: '80%'
                        }}>
                            {popupImage.explanation}
                        </div>
                    )}
                </div>
            )}

            {/* global animate-spin class */}
            <style>{`
                @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
                }
                .animate-spin {
                animation: spin 1s linear infinite;
                }
            `}</style>

            <Toaster position="bottom-right" />
            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                isDanger={confirmModal.isDanger}
            />
        </div>
    );
}

export default App;
