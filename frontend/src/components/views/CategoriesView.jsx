import { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../services/api';
import { Plus, Trash2, Edit2, Check, X, Tag } from 'lucide-react';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../modals/ConfirmationModal';

export default function CategoriesView() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newCategory, setNewCategory] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [editingSub, setEditingSub] = useState(null); // { catId, subId }
    const [editSubName, setEditSubName] = useState('');

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: null,
        isDanger: false
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            setCategories(res.data);
        } catch (err) {
            console.error("Failed to fetch categories", err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newCategory.trim()) return;
        try {
            const res = await createCategory(newCategory);
            setCategories([...categories, res.data]);
            setNewCategory('');
        } catch (err) {
            console.error(err);
            // Show the actual error from the backend
            alert("Failed to add category: " + (err.response?.data?.error || err.message));
        }
    };

    const handleDelete = (id) => {
        setConfirmModal({
            isOpen: true,
            title: 'Delete Category',
            message: 'Are you sure you want to delete this category? This will PERMANENTLY DELETE all notes filed under this category!',
            isDanger: true,
            onConfirm: async () => {
                try {
                    await deleteCategory(id);
                    setCategories(categories.filter(c => c._id !== id));
                    toast.success("Category deleted");
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (err) {
                    toast.error("Failed to delete category");
                }
            }
        });
    };

    const startEdit = (category) => {
        setEditingId(category._id);
        setEditName(category.name);
    };

    const saveEdit = async () => {
        try {
            const res = await updateCategory(editingId, { name: editName });
            setCategories(categories.map(c => c._id === editingId ? res.data : c));
            setEditingId(null);
        } catch (err) {
            alert("Failed to update category");
        }
    };

    const handleAddSubCategory = async (parentId, subName) => {
        if (!subName.trim()) return;

        const category = categories.find(c => c._id === parentId);
        if (!category) return;

        const updatedSubCategories = [...(category.subCategories || []), { name: subName }];

        try {
            const res = await updateCategory(parentId, {
                subCategories: updatedSubCategories
            });
            setCategories(categories.map(c => c._id === parentId ? res.data : c));
            toast.success("Sub-category added");
        } catch (err) {
            console.error(err);
            toast.error("Failed to add sub-category");
        }
    };

    const handleDeleteSubCategory = (parentId, subId) => {
        const category = categories.find(c => c._id === parentId);
        if (!category) return;
        const subCatName = category.subCategories.find(s => s._id === subId)?.name;

        setConfirmModal({
            isOpen: true,
            title: 'Delete Sub-category',
            message: `Are you sure you want to delete the sub-category "${subCatName}"? This will PERMANENTLY DELETE all notes in this sub-category!`,
            isDanger: true,
            onConfirm: async () => {
                const updatedSubCategories = category.subCategories.filter(sc => sc._id !== subId);
                try {
                    const res = await updateCategory(parentId, {
                        subCategories: updatedSubCategories
                    });
                    setCategories(categories.map(c => c._id === parentId ? res.data : c));
                    toast.success("Sub-category deleted");
                    setConfirmModal(prev => ({ ...prev, isOpen: false }));
                } catch (err) {
                    console.error(err);
                    toast.error("Failed to delete sub-category");
                }
            }
        });
    };

    const startEditSub = (catId, sub) => {
        setEditingSub({ catId, subId: sub._id });
        setEditSubName(sub.name);
    };

    const saveEditSub = async () => {
        if (!editingSub || !editSubName.trim()) return;
        const { catId, subId } = editingSub;

        const category = categories.find(c => c._id === catId);
        if (!category) return;

        const updatedSubCategories = category.subCategories.map(sc =>
            sc._id === subId ? { ...sc, name: editSubName } : sc
        );

        try {
            const res = await updateCategory(catId, {
                subCategories: updatedSubCategories
            });
            setCategories(categories.map(c => c._id === catId ? res.data : c));
            setEditingSub(null);
            toast.success("Sub-category updated");
        } catch (err) {
            console.error(err);
            toast.error("Failed to update sub-category");
        }
    };

    const filteredCategories = categories.filter(cat => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        // Match Category Name OR any SubCategory Name
        return cat.name.toLowerCase().includes(term) || cat.subCategories?.some(sub => sub.name.toLowerCase().includes(term));
    });

    if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading categories...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Manage Categories</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Add, edit, or remove categories to organize your notes.</p>

            {/* Search Categories */}
            <div style={{ marginBottom: '24px' }}>
                <input
                    type="text"
                    className="input-modern"
                    placeholder="Search categories..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '12px', fontSize: '15px' }}
                />
            </div>

            {/* Add New Category */}
            <form onSubmit={handleAdd} style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
                <input
                    type="text"
                    className="input-modern"
                    placeholder="New Main Category..."
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    style={{ flex: 1 }}
                />
                <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={18} /> Add Category
                </button>
            </form>

            <div className="card-modern">
                {filteredCategories.length > 0 ? (
                    filteredCategories.map(category => (
                        <div key={category._id} style={{ borderBottom: '1px solid var(--border-default)' }}>
                            {/* Main Category Row */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '16px',
                                backgroundColor: 'transparent'
                            }}>
                                {editingId === category._id ? (
                                    <div style={{ display: 'flex', gap: '8px', flex: 1, marginRight: '16px' }}>
                                        <input
                                            type="text"
                                            className="input-modern"
                                            value={editName}
                                            onChange={e => setEditName(e.target.value)}
                                            autoFocus
                                        />
                                        <button onClick={saveEdit} style={{ color: '#10B981', background: 'none', border: 'none', cursor: 'pointer' }}><Check size={20} /></button>
                                        <button onClick={() => setEditingId(null)} style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <Tag size={18} color="var(--text-muted)" />
                                        <span style={{ fontWeight: 600, fontSize: '16px', color: 'var(--text-primary)' }}>{category.name}</span>
                                        {category.isDefault && <span style={{ fontSize: '10px', backgroundColor: 'var(--bg-input)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-secondary)' }}>DEFAULT</span>}
                                    </div>
                                )}

                                {!category.isDefault && editingId !== category._id && (
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => startEdit(category)} style={{ padding: '6px', color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button onClick={() => handleDelete(category._id)} style={{ padding: '6px', color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Sub-categories Section */}
                            <div style={{ padding: '0 16px 16px 46px', borderTop: '1px dashed var(--border-default)' }}>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                                    {category.subCategories && category.subCategories.map(sub => (
                                        <div key={sub._id} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            backgroundColor: 'var(--bg-input)',
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            fontSize: '14px',
                                            color: 'var(--text-secondary)'
                                        }}>
                                            {editingSub?.subId === sub._id ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <input
                                                        type="text"
                                                        value={editSubName}
                                                        onChange={(e) => setEditSubName(e.target.value)}
                                                        className="input-modern"
                                                        style={{
                                                            padding: '2px 4px',
                                                            height: '24px',
                                                            width: '100px',
                                                            fontSize: '13px'
                                                        }}
                                                        autoFocus
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') saveEditSub();
                                                            if (e.key === 'Escape') setEditingSub(null);
                                                        }}
                                                    />
                                                    <button onClick={saveEditSub} style={{ color: '#10B981', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><Check size={14} /></button>
                                                    <button onClick={() => setEditingSub(null)} style={{ color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}><X size={14} /></button>
                                                </div>
                                            ) : (
                                                <>
                                                    <span
                                                        onClick={() => startEditSub(category._id, sub)}
                                                        style={{ marginRight: '6px', cursor: 'pointer' }}
                                                        title="Click to edit"
                                                    >
                                                        {sub.name}
                                                    </span>
                                                    <button
                                                        onClick={() => handleDeleteSubCategory(category._id, sub._id)}
                                                        style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--text-muted)' }}
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    ))}

                                    {/* Add Sub Input - Small inline form */}
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const input = e.target.elements.subName;
                                            handleAddSubCategory(category._id, input.value);
                                            input.value = '';
                                            input.focus(); // Keep focus for rapid entry
                                        }}
                                        style={{ display: 'flex', alignItems: 'center' }}
                                    >
                                        <input
                                            name="subName"
                                            placeholder="+ Sub-category"
                                            style={{
                                                border: '1px dashed var(--border-default)',
                                                borderRadius: '12px',
                                                padding: '4px 10px',
                                                fontSize: '13px',
                                                width: '120px',
                                                outline: 'none',
                                                backgroundColor: 'transparent',
                                                color: 'var(--text-primary)'
                                            }}
                                        />
                                    </form>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No categories found matching "{searchTerm}"
                    </div>
                )}
            </div>

            <ConfirmationModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                isDanger={confirmModal.isDanger}
            />
        </div >
    );
}
