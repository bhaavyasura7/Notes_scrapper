import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { FileText, Heart, Tag, Sparkles, X, ExternalLink, Image as ImageIcon, PenLine, Save, Trash2, Plus, Moon, Sun } from 'lucide-react';
import { getNotes, getCategories, createNote, deleteNote, toggleFavorite, deleteImage, updateNote, deleteNoteImage } from './services/api';

/* Components */
import Sidebar from './components/layout/Sidebar';
import StatsCard from './components/common/StatsCard';
import NoteCard from './components/common/NoteCard';
import AddNoteModal from './components/modals/AddNoteModal';
import CategoriesView from './components/views/CategoriesView';
import DashboardView from './components/views/DashboardView';
import AllNotesView from './components/views/AllNotesView';
import FavoritesView from './components/views/FavoritesView';
import ConfirmationModal from './components/modals/ConfirmationModal';
import NoteDetailModal from './components/modals/NoteDetailModal';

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
            // Clear filters when switching tabs
            newParams.delete('cat');
            newParams.delete('subCat');
            return newParams;
        });
        // Also clear local search/filter state if needed
        setSearchQuery('');
        setFilterDate('');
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
        getCategories().then(res => setCategories(res.data)).catch(err => console.error(err));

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
            const res = await getNotes();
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
                    await deleteNote(id);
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
        let subCategoryToScrape = '';

        if (dataOrEvent.preventDefault) {
            dataOrEvent.preventDefault();
            return;
        } else {
            urlToScrape = dataOrEvent.url;
            titleToScrape = dataOrEvent.title;
            categoryToScrape = dataOrEvent.category;
            subCategoryToScrape = dataOrEvent.subCategory;
        }

        if (!urlToScrape) return;

        setLoading(true);
        // Toast is promise-based for loading state
        const scrapePromise = createNote({
            url: urlToScrape,
            title: titleToScrape,
            category: categoryToScrape,
            subCategory: subCategoryToScrape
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
            const res = await updateNote(selectedNote._id || selectedNote.noteId, {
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
            const res = await toggleFavorite(id);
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
                    const res = await deleteNoteImage(noteId, imageId);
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

    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const renderContent = () => {
        if (activeTab === 'categories') {
            return <CategoriesView />;
        }

        if (activeTab === 'settings') {
            return (
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Settings</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Manage your preferences and application settings.</p>

                    <div className="card-modern" style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-primary)' }}>Appearance</h3>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-default)' }}>
                            <span style={{ color: 'var(--text-primary)' }}>Theme Mode</span>
                            <div style={{ display: 'flex', gap: '8px', padding: '4px', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                                <button
                                    onClick={() => setTheme('light')}
                                    aria-label="Light Mode"
                                    style={{
                                        padding: '8px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        backgroundColor: theme === 'light' ? 'var(--bg-card)' : 'transparent',
                                        boxShadow: theme === 'light' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                        cursor: 'pointer',
                                        color: theme === 'light' ? 'var(--color-primary)' : 'var(--text-muted)'
                                    }}
                                >
                                    <Sun size={16} />
                                </button>
                                <button
                                    onClick={() => setTheme('dark')}
                                    aria-label="Dark Mode"
                                    style={{
                                        padding: '8px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        backgroundColor: theme === 'dark' ? 'var(--bg-card)' : 'transparent',
                                        boxShadow: theme === 'dark' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none',
                                        cursor: 'pointer',
                                        color: theme === 'dark' ? 'var(--color-primary)' : 'var(--text-muted)'
                                    }}
                                >
                                    <Moon size={16} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card-modern">
                        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px', color: 'var(--text-primary)' }}>Data Management</h3>
                        <button
                            className="btn-primary"
                            style={{ backgroundColor: '#EF4444', alignItems: 'center', gap: '8px', color: 'white' }}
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

        if (activeTab === 'dashboard') {
            return (
                <DashboardView
                    stats={stats}
                    notes={filteredNotes}
                    onNoteClick={setSelectedNote}
                    onFavorite={handleToggleFavorite}
                />
            );
        }

        if (activeTab === 'favorites') {
            return (
                <FavoritesView
                    notes={filteredNotes}
                    searchQuery={searchQuery}
                    categories={categories}
                    activeCategory={activeCategory}
                    setCategoryFilter={setCategoryFilter}
                    activeSubCategory={activeSubCategory}
                    setSubCategoryFilter={setSubCategoryFilter}
                    filterDate={filterDate}
                    setFilterDate={setFilterDate}
                    sortOrder={sortOrder}
                    setSortOrder={setSortOrder}
                    onNoteClick={setSelectedNote}
                    onFavorite={handleToggleFavorite}
                />
            );
        }

        return (
            <AllNotesView
                notes={filteredNotes}
                loading={loading}
                searchQuery={searchQuery}
                categories={categories}
                activeCategory={activeCategory}
                setCategoryFilter={setCategoryFilter}
                activeSubCategory={activeSubCategory}
                setSubCategoryFilter={setSubCategoryFilter}
                filterDate={filterDate}
                setFilterDate={setFilterDate}
                sortOrder={sortOrder}
                setSortOrder={setSortOrder}
                onNoteClick={setSelectedNote}
                onFavorite={handleToggleFavorite}
            />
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
            <NoteDetailModal
                selectedNote={selectedNote}
                onClose={() => setSelectedNote(null)}
                onDelete={handleDelete}
                onDeleteImage={handleDeleteImage}
                userNoteInput={userNoteInput}
                setUserNoteInput={setUserNoteInput}
                onSaveUserNote={handleSaveUserNote}
                setPopupImage={setPopupImage}
            />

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
