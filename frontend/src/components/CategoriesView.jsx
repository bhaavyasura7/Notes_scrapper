import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit2, Check, X, Tag } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function CategoriesView() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newCategory, setNewCategory] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await axios.get('/api/categories');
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
            const res = await axios.post('/api/categories', { name: newCategory });
            setCategories([...categories, res.data]);
            setNewCategory('');
        } catch (err) {
            console.error(err);
            // Show the actual error from the backend
            alert("Failed to add category: " + (err.response?.data?.error || err.message));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this category?")) return;
        try {
            await axios.delete(`/api/categories/${id}`);
            setCategories(categories.filter(c => c._id !== id));
        } catch (err) {
            alert("Failed to delete category");
        }
    };

    const startEdit = (category) => {
        setEditingId(category._id);
        setEditName(category.name);
    };

    const saveEdit = async () => {
        try {
            const res = await axios.put(`/api/categories/${editingId}`, { name: editName });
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
            const res = await axios.put(`/api/categories/${parentId}`, {
                subCategories: updatedSubCategories
            });
            setCategories(categories.map(c => c._id === parentId ? res.data : c));
            toast.success("Sub-category added");
        } catch (err) {
            console.error(err);
            toast.error("Failed to add sub-category");
        }
    };

    const handleDeleteSubCategory = async (parentId, subId) => {
        if (!window.confirm("Delete this sub-category?")) return;

        const category = categories.find(c => c._id === parentId);
        if (!category) return;

        // Filter out the sub-category by ID
        const updatedSubCategories = category.subCategories.filter(sc => sc._id !== subId);

        try {
            const res = await axios.put(`/api/categories/${parentId}`, {
                subCategories: updatedSubCategories
            });
            setCategories(categories.map(c => c._id === parentId ? res.data : c));
            toast.success("Sub-category deleted");
        } catch (err) {
            console.error(err);
            toast.error("Failed to delete sub-category");
        }
    };

    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading categories...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>Manage Categories</h2>
            <p style={{ color: '#4B5563', marginBottom: '32px' }}>Add, edit, or remove categories to organize your notes.</p>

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
                {categories.map(category => (
                    <div key={category._id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                        {/* Main Category Row */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '16px',
                            backgroundColor: '#FFFFFF'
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
                                    <Tag size={18} color="#6B7280" />
                                    <span style={{ fontWeight: 600, fontSize: '16px', color: '#111827' }}>{category.name}</span>
                                    {category.isDefault && <span style={{ fontSize: '10px', backgroundColor: '#E5E7EB', padding: '2px 6px', borderRadius: '4px', color: '#374151' }}>DEFAULT</span>}
                                </div>
                            )}

                            {!category.isDefault && editingId !== category._id && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => startEdit(category)} style={{ padding: '6px', color: '#6B7280', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(category._id)} style={{ padding: '6px', color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Sub-categories Section */}
                        <div style={{ padding: '0 16px 16px 46px', borderTop: '1px dashed #E5E7EB' }}>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                                {category.subCategories && category.subCategories.map(sub => (
                                    <div key={sub._id} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        backgroundColor: '#F3F4F6',
                                        padding: '4px 10px',
                                        borderRadius: '12px',
                                        fontSize: '14px',
                                        color: '#4B5563'
                                    }}>
                                        <span style={{ marginRight: '6px' }}>{sub.name}</span>
                                        <button
                                            onClick={() => handleDeleteSubCategory(category._id, sub._id)}
                                            style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: '#9CA3AF' }}
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}

                                {/* Add Sub Input - Small inline form */}
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        handleAddSubCategory(category._id, e.target.elements.subName.value);
                                        e.target.reset();
                                    }}
                                    style={{ display: 'flex', alignItems: 'center' }}
                                >
                                    <input
                                        name="subName"
                                        placeholder="+ Sub-category"
                                        style={{
                                            border: '1px dashed #D1D5DB',
                                            borderRadius: '12px',
                                            padding: '4px 10px',
                                            fontSize: '13px',
                                            width: '120px',
                                            outline: 'none'
                                        }}
                                    />
                                </form>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
