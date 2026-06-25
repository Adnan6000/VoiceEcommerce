// File: frontend/src/pages/admin/AdminProducts.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import styled from 'styled-components';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';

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

const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${BRAND.text};
  margin: 0;
`;

const Subtitle = styled.span`
  font-size: 14px;
  color: ${BRAND.muted};
`;

const AddBtn = styled(Link)`
  background: ${BRAND.primary};
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: opacity 0.2s ease;
  
  &:hover {
    opacity: 0.9;
  }
`;

const FilterBar = styled.div`
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchWrapper = styled.div`
  position: relative;
  flex: 1;
  min-width: 200px;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 16px 10px 40px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-color: ${BRAND.primary};
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: ${BRAND.muted};
`;

const Select = styled.select`
  padding: 10px 16px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: #fff;
  cursor: pointer;
  min-width: 160px;

  &:focus {
    border-color: ${BRAND.primary};
  }

  @media (max-width: 480px) {
    min-width: unset;
    width: 100%;
  }
`;

const TableCard = styled.div`
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 12px;
  overflow-x: auto;
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    overflow-x: visible;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  text-align: left;

  @media (max-width: 768px) {
    & thead { display: none; }
    & tbody tr {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border-bottom: 1px solid ${BRAND.border};
      position: relative;
    }
    & tbody td {
      padding: 4px 0;
      border: none;
    }
  }
`;

const Th = styled.th`
  padding: 14px 16px;
  border-bottom: 1px solid ${BRAND.border};
  font-size: 13px;
  font-weight: 600;
  color: ${BRAND.muted};
  background: ${BRAND.surface};
`;

const Tr = styled.tr`
  border-bottom: 1px solid ${BRAND.border};
  background: ${props => (props.$lowStock ? '#FFF7ED' : '#fff')};
  transition: background 0.15s ease;
  
  &:hover {
    background: ${props => (props.$lowStock ? '#FFEDD5' : '#F9FAFB')};
  }
`;

const Td = styled.td`
  padding: 14px 16px;
  font-size: 14px;
  color: ${BRAND.text};
  vertical-align: middle;
`;

const Checkbox = styled.input.attrs({ type: 'checkbox' })`
  width: 16px;
  height: 16px;
  cursor: pointer;
`;

const ProductImage = styled.img`
  width: 48px;
  height: 48px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid ${BRAND.border};

  @media (max-width: 768px) {
    width: 56px;
    height: 56px;
  }
`;

const MobileProductCard = styled.div`
  display: none;
  @media (max-width: 768px) {
    display: flex;
    width: 100%;
    gap: 12px;
    align-items: flex-start;
    padding: 12px 0;
    border-bottom: 1px solid ${BRAND.border};
  }
`;

const MobileCardInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const MobileCardRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
  flex-wrap: wrap;
  gap: 6px;
`;

const MobileCardActions = styled.div`
  display: flex;
  gap: 6px;
  margin-top: 8px;
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  background: ${props => (props.$active ? 'rgba(0, 176, 116, 0.15)' : 'rgba(107, 114, 128, 0.15)')};
  color: ${props => (props.$active ? BRAND.success : BRAND.muted)};
`;

const StockCell = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: ${props => (props.$low ? '700' : '400')};
  color: ${props => (props.$low ? BRAND.danger : BRAND.text)};
`;

const ActionBtn = styled.button`
  background: transparent;
  border: none;
  color: ${BRAND.muted};
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  
  &:hover {
    background: #f0f0f0;
    color: ${props => props.$hoverColor || BRAND.primary};
  }
`;

const BulkActionBar = styled.div`
  background: ${BRAND.navy};
  color: #fff;
  padding: 12px 24px;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 12px;
`;

const BulkActionsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: flex-start;
  }
`;

const BulkInput = styled.input`
  padding: 8px 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border-radius: 6px;
  width: 140px;
  font-size: 13px;
  outline: none;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
`;

const BulkBtn = styled.button`
  background: ${props => props.$color || BRAND.primary};
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    opacity: 0.9;
  }
`;

const PaginationRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-top: 1px solid ${BRAND.border};
  background: #fff;
`;

const PageBtn = styled.button`
  background: #fff;
  border: 1px solid ${BRAND.border};
  color: ${BRAND.text};
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  
  &:disabled {
    color: rgba(0,0,0,0.25);
    cursor: not-allowed;
  }
  
  &:not(:disabled):hover {
    background: ${BRAND.surface};
  }
`;

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkDiscount, setBulkDiscount] = useState('');
  
  const navigate = useNavigate();
  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // reset page on search
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchProducts = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const limit = 20;
      let queryUrl = `${backendUrl}/api/products/admin/all?page=${page}&limit=${limit}`;
      if (debouncedSearch) queryUrl += `&search=${encodeURIComponent(debouncedSearch)}`;
      
      const res = await axios.get(queryUrl, config);
      setProducts(res.data.products);
      setTotal(res.data.total);
    } catch (err) {
      console.error('Error fetching admin products', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const res = await axios.get(`${backendUrl}/api/categories`, config);
      setCategories(res.data);
    } catch (err) {
      console.error('Error fetching categories', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map(p => p._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleToggleActive = async (product) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.patch(`${backendUrl}/api/products/${product._id}/status`, { isActive: !product.isActive }, config);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this product permanently?')) {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
        await axios.delete(`${backendUrl}/api/products/${id}`, config);
        fetchProducts();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleBulkUpdate = async (update) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.put(`${backendUrl}/api/products/bulk`, { ids: selectedIds, update }, config);
      setSelectedIds([]);
      fetchProducts();
      alert('Bulk update applied successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkDiscount = async () => {
    if (!bulkDiscount || isNaN(Number(bulkDiscount))) return;
    const discount = Number(bulkDiscount);
    // Multiply price by (1 - discount/100)
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      // We will perform a custom discount bulk update loop or calculate prices on the server.
      // Wait, in products/bulk handler:
      // Product.updateMany({ _id: { $in: ids } }, update)
      // Since it's a fixed update object, we can apply bulk price discount in code or update prices.
      // Let's perform updates iteratively to calculate exact discount prices for each product.
      const itemsToUpdate = products.filter(p => selectedIds.includes(p._id));
      await Promise.all(itemsToUpdate.map(async p => {
        const newPrice = Math.round(p.price * (1 - discount / 100));
        await axios.put(`${backendUrl}/api/products/${p._id}`, { price: newPrice, comparePrice: p.price }, config);
      }));
      setBulkDiscount('');
      setSelectedIds([]);
      fetchProducts();
      alert('Bulk discounts applied!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Are you sure you want to delete the ${selectedIds.length} selected products?`)) {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
        await Promise.all(selectedIds.map(id => 
          axios.delete(`${backendUrl}/api/products/${id}`, config)
        ));
        setSelectedIds([]);
        fetchProducts();
        alert('Products deleted!');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Filter products locally by category dropdown
  const filteredProducts = products.filter(p => {
    if (!selectedCategory) return true;
    return p.category?._id === selectedCategory || p.category === selectedCategory;
  });

  const totalPages = Math.ceil(total / 20);

  return (
    <Container>
      <TopRow>
        <TitleGroup>
          <Title>Products Inventory</Title>
          <Subtitle>{total} total products found</Subtitle>
        </TitleGroup>
        <AddBtn to="/admin/products/new">
          <Plus size={18} /> Add Product
        </AddBtn>
      </TopRow>
      
      <FilterBar>
        <SearchWrapper>
          <SearchIcon size={16} />
          <SearchInput
            placeholder="Search products by name or brand..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </SearchWrapper>
        
        <Select 
          value={selectedCategory} 
          onChange={e => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </Select>
      </FilterBar>

      <TableCard>
        {/* Desktop Table View */}
        <Table className="hidden-mobile">
          <thead>
            <tr>
              <Th style={{ width: '40px' }}>
                <Checkbox
                  checked={selectedIds.length === products.length && products.length > 0}
                  onChange={handleSelectAll}
                />
              </Th>
              <Th>Image</Th>
              <Th>Name</Th>
              <Th>Category</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Status</Th>
              <Th style={{ textAlign: 'right' }}>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => {
              const lowStock = (p.countInStock || p.stock || 0) <= (p.lowStockThreshold || 10);
              return (
                <Tr key={p._id} $lowStock={lowStock}>
                  <Td>
                    <Checkbox
                      checked={selectedIds.includes(p._id)}
                      onChange={() => handleSelectOne(p._id)}
                    />
                  </Td>
                  <Td>
                    <ProductImage src={p.image || p.images?.[0] || 'https://via.placeholder.com/48'} alt={p.name} />
                  </Td>
                  <Td style={{ fontWeight: '600' }}>{p.name}</Td>
                  <Td>{p.category?.name || 'Uncategorized'}</Td>
                  <Td>PKR {p.price?.toLocaleString()}</Td>
                  <Td>
                    <StockCell $low={lowStock}>
                      {lowStock && <AlertTriangle size={14} />}
                      {p.countInStock || p.stock || 0}
                    </StockCell>
                  </Td>
                  <Td>
                    <StatusBadge $active={p.isActive}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </Td>
                  <Td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <ActionBtn onClick={() => navigate(`/admin/products/${p._id}`)}>
                        <Edit2 size={16} />
                      </ActionBtn>
                      <ActionBtn onClick={() => handleToggleActive(p)}>
                        {p.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                      </ActionBtn>
                      <ActionBtn onClick={() => handleDelete(p._id)} $hoverColor={BRAND.danger}>
                        <Trash2 size={16} />
                      </ActionBtn>
                    </div>
                  </Td>
                </Tr>
              );
            })}
            {filteredProducts.length === 0 && (
              <tr>
                <Td colSpan={8} style={{ textAlign: 'center', color: BRAND.muted, padding: '24px' }}>
                  No products found.
                </Td>
              </tr>
            )}
          </tbody>
        </Table>

        {/* Mobile Card View */}
        <div className="mobile-only" style={{ padding: '8px' }}>
          {filteredProducts.map(p => {
            const lowStock = (p.countInStock || p.stock || 0) <= (p.lowStockThreshold || 10);
            return (
              <MobileProductCard key={p._id}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <Checkbox
                    checked={selectedIds.includes(p._id)}
                    onChange={() => handleSelectOne(p._id)}
                  />
                  <ProductImage src={p.image || p.images?.[0] || 'https://via.placeholder.com/48'} alt={p.name} />
                </div>
                <MobileCardInfo>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: BRAND.text }}>{p.name}</div>
                  <div style={{ fontSize: '12px', color: BRAND.muted, marginTop: '2px' }}>{p.category?.name || 'Uncategorized'}</div>
                  <MobileCardRow>
                    <span style={{ fontWeight: '700', color: BRAND.text }}>PKR {p.price?.toLocaleString()}</span>
                    <StockCell $low={lowStock} style={{ fontSize: '12px' }}>
                      {lowStock && <AlertTriangle size={12} />}
                      Stock: {p.countInStock || p.stock || 0}
                    </StockCell>
                    <StatusBadge $active={p.isActive}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </StatusBadge>
                  </MobileCardRow>
                  <MobileCardActions>
                    <ActionBtn onClick={() => navigate(`/admin/products/${p._id}`)}>
                      <Edit2 size={16} />
                    </ActionBtn>
                    <ActionBtn onClick={() => handleToggleActive(p)}>
                      {p.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                    </ActionBtn>
                    <ActionBtn onClick={() => handleDelete(p._id)} $hoverColor={BRAND.danger}>
                      <Trash2 size={16} />
                    </ActionBtn>
                  </MobileCardActions>
                </MobileCardInfo>
              </MobileProductCard>
            );
          })}
          {filteredProducts.length === 0 && (
            <div style={{ textAlign: 'center', color: BRAND.muted, padding: '24px', fontSize: '14px' }}>
              No products found.
            </div>
          )}
        </div>

        <PaginationRow>
          <PageBtn 
            disabled={page === 1} 
            onClick={() => setPage(p => p - 1)}
          >
            <ChevronLeft size={16} /> Prev
          </PageBtn>
          <span style={{ fontSize: '13px', color: BRAND.muted }}>
            Page {page} of {totalPages || 1}
          </span>
          <PageBtn 
            disabled={page === totalPages || totalPages === 0} 
            onClick={() => setPage(p => p + 1)}
          >
            Next <ChevronRight size={16} />
          </PageBtn>
        </PaginationRow>
      </TableCard>

      {selectedIds.length > 0 && (
        <BulkActionBar>
          <span style={{ fontSize: '14px', fontWeight: '600' }}>
            {selectedIds.length} items selected
          </span>
          <BulkActionsGroup>
            <Select 
              value={bulkCategory} 
              onChange={e => {
                setBulkCategory(e.target.value);
                if (e.target.value) handleBulkUpdate({ category: e.target.value });
              }}
              style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              <option value="" style={{ color: BRAND.text }}>Update Category ▾</option>
              {categories.map(c => (
                <option key={c._id} value={c._id} style={{ color: BRAND.text }}>{c.name}</option>
              ))}
            </Select>

            <BulkInput
              placeholder="Bulk Discount %"
              value={bulkDiscount}
              onChange={e => setBulkDiscount(e.target.value)}
            />
            <BulkBtn onClick={handleBulkDiscount}>Apply %</BulkBtn>

            <BulkBtn $color={BRAND.success} onClick={() => handleBulkUpdate({ isActive: true })}>
              Activate
            </BulkBtn>
            <BulkBtn $color={BRAND.muted} onClick={() => handleBulkUpdate({ isActive: false })}>
              Deactivate
            </BulkBtn>
            <BulkBtn $color={BRAND.danger} onClick={handleBulkDelete}>
              Delete
            </BulkBtn>
          </BulkActionsGroup>
        </BulkActionBar>
      )}
    </Container>
  );
};

export default AdminProducts;