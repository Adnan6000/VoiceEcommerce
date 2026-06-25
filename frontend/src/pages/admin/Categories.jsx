// File: frontend/src/pages/admin/Categories.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { Plus, Edit2, Trash2, Save, GripVertical, Check, X } from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const BRAND = {
  primary:   '#F85606',  // orange — CTAs, badges, active states
  navy:      '#1A1A2E',  // admin sidebar, footer
  gold:      '#FFD700',  // stars, highlights
  surface:   '#F8F9FA',  // page background
  white:     '#FFFFFF',  // cards
  success:   '#00B074',
  danger:    '#FF3B3B',
  info:      '#2563EB',
  warning:   '#F59E0B',
  text:      '#1A1A2E',
  muted:     '#6B7280',
  border:    '#E5E7EB',
};

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${BRAND.text};
  margin: 0;
`;

const InlineForm = styled.form`
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
`;

const Input = styled.input`
  padding: 10px 14px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-color: ${BRAND.primary};
  }
`;

const FormBtn = styled.button`
  background: ${BRAND.primary};
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:hover {
    opacity: 0.9;
  }
`;

const ListCard = styled.div`
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ListHeader = styled.div`
  display: grid;
  grid-template-columns: 40px 60px 1fr 1fr 100px 120px;
  padding: 14px 16px;
  border-bottom: 2px solid ${BRAND.border};
  font-size: 13px;
  font-weight: 600;
  color: ${BRAND.muted};
  background: ${BRAND.surface};
  align-items: center;
  
  @media (max-width: 600px) {
    grid-template-columns: 40px 1fr 80px;
    div:nth-child(4), div:nth-child(5) {
      display: none;
    }
  }
`;

const ItemRow = styled.div`
  display: grid;
  grid-template-columns: 40px 60px 1fr 1fr 100px 120px;
  padding: 12px 16px;
  border-bottom: 1px solid ${BRAND.border};
  background: #fff;
  align-items: center;
  
  @media (max-width: 600px) {
    grid-template-columns: 40px 1fr 80px;
    span.slug, span.usage {
      display: none;
    }
  }
`;

const DragHandle = styled.div`
  cursor: grab;
  color: ${BRAND.muted};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  
  &:active {
    cursor: grabbing;
  }
`;

const ActionBtn = styled.button`
  background: transparent;
  border: none;
  color: ${props => props.$color || BRAND.muted};
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  
  &:hover {
    background: #f0f0f0;
    color: ${props => props.$hoverColor || BRAND.primary};
  }
`;

// Sortable Item Component
const SortableCategoryItem = ({ 
  category, 
  onToggleActive, 
  onDelete, 
  onStartEdit,
  editingId,
  editName,
  setEditName,
  editIcon,
  setEditIcon,
  onSaveEdit,
  onCancelEdit
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: category._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
    position: 'relative'
  };

  const isEditing = editingId === category._id;

  return (
    <ItemRow ref={setNodeRef} style={style} {...attributes}>
      <DragHandle {...listeners}>
        <GripVertical size={16} />
      </DragHandle>
      
      {isEditing ? (
        <>
          <Input 
            value={editIcon} 
            onChange={e => setEditIcon(e.target.value)} 
            style={{ width: '45px', padding: '6px', textAlign: 'center' }} 
          />
          <Input 
            value={editName} 
            onChange={e => setEditName(e.target.value)} 
            style={{ padding: '6px' }} 
          />
          <span className="slug" style={{ color: BRAND.muted, fontStyle: 'italic' }}>
            Auto-generated slug
          </span>
          <span className="usage"></span>
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
            <ActionBtn onClick={onSaveEdit} $color={BRAND.success}>
              <Check size={16} />
            </ActionBtn>
            <ActionBtn onClick={onCancelEdit} $color={BRAND.danger}>
              <X size={16} />
            </ActionBtn>
          </div>
        </>
      ) : (
        <>
          <span style={{ fontSize: '20px', textAlign: 'center' }}>{category.icon || '📁'}</span>
          <span style={{ fontWeight: '600' }}>{category.name}</span>
          <span className="slug" style={{ fontFamily: 'monospace', color: BRAND.muted }}>{category.slug}</span>
          <span className="usage"></span>
          <input
            type="checkbox"
            checked={category.isActive}
            onChange={() => onToggleActive(category)}
            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
          />
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <ActionBtn onClick={() => onStartEdit(category)}>
              <Edit2 size={15} />
            </ActionBtn>
            <ActionBtn onClick={() => onDelete(category._id)} $hoverColor={BRAND.danger}>
              <Trash2 size={15} />
            </ActionBtn>
          </div>
        </>
      )}
    </ItemRow>
  );
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  
  // Inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editIcon, setEditIcon] = useState('');

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchCategories = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      // Fetch categories (sorted by sortOrder in our new router)
      const res = await axios.get(`${backendUrl}/api/categories`, config);
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.post(`${backendUrl}/api/categories`, {
        name: name.trim(),
        icon: icon.trim(),
        sortOrder: categories.length
      }, config);
      
      setName('');
      setIcon('📁');
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating category');
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.put(`${backendUrl}/api/categories/${cat._id}`, { isActive: !cat.isActive }, config);
      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deactivate/delete this category?')) {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
        await axios.delete(`${backendUrl}/api/categories/${id}`, config);
        fetchCategories();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStartEdit = (cat) => {
    setEditingId(cat._id);
    setEditName(cat.name);
    setEditIcon(cat.icon || '📁');
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) return;
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.put(`${backendUrl}/api/categories/${editingId}`, {
        name: editName.trim(),
        icon: editIcon.trim()
      }, config);
      setEditingId(null);
      fetchCategories();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating category');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = categories.findIndex(i => i._id === active.id);
      const newIndex = categories.findIndex(i => i._id === over.id);
      const newArray = arrayMove(categories, oldIndex, newIndex);
      
      // Update local state optimistically
      setCategories(newArray);

      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
        const reordered = newArray.map((c, index) => ({
          id: c._id,
          sortOrder: index
        }));
        await axios.put(`${backendUrl}/api/categories/reorder`, { order: reordered }, config);
      } catch (err) {
        console.error('Failed to save category ordering', err);
        fetchCategories();
      }
    }
  };

  return (
    <Container>
      <Title>Category Reordering & Settings</Title>

      <InlineForm onSubmit={handleAddCategory}>
        <Input
          type="text"
          value={icon}
          onChange={e => setIcon(e.target.value)}
          placeholder="Icon (Emoji)"
          style={{ width: '100px' }}
        />
        <Input
          required
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Category Name"
          style={{ flex: 1, minWidth: '180px' }}
        />
        <FormBtn type="submit">
          <Plus size={16} /> Add Category
        </FormBtn>
      </InlineForm>

      <ListCard>
        <ListHeader>
          <div>Order</div>
          <div>Icon</div>
          <div>Name</div>
          <div className="slug">Slug</div>
          <div className="usage">Active</div>
          <div style={{ textAlign: 'right' }}>Actions</div>
        </ListHeader>

        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={categories.map(c => c._id)} strategy={verticalListSortingStrategy}>
            {categories.map(c => (
              <SortableCategoryItem
                key={c._id}
                category={c}
                editingId={editingId}
                editName={editName}
                setEditName={setEditName}
                editIcon={editIcon}
                setEditIcon={setEditIcon}
                onToggleActive={handleToggleActive}
                onDelete={handleDelete}
                onStartEdit={handleStartEdit}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={() => setEditingId(null)}
              />
            ))}
          </SortableContext>
        </DndContext>

        {categories.length === 0 && (
          <div style={{ textAlign: 'center', color: BRAND.muted, padding: '24px' }}>
            No categories available. Add one above.
          </div>
        )}
      </ListCard>
    </Container>
  );
};

export default Categories;
