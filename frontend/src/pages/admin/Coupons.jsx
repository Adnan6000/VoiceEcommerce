// File: frontend/src/pages/admin/Coupons.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { Plus, Edit2, Trash2, X, Save, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 700;
  color: ${BRAND.text};
  margin: 0;
`;

const AddBtn = styled.button`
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
  gap: 8px;
  
  &:hover {
    opacity: 0.9;
  }
`;

const TableCard = styled.div`
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 12px;
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  text-align: left;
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
  
  &:hover {
    background: #F9FAFB;
  }
`;

const Td = styled.td`
  padding: 14px 16px;
  font-size: 14px;
  color: ${BRAND.text};
  vertical-align: middle;
`;

const CodeBadge = styled.span`
  font-family: monospace;
  font-weight: 700;
  font-size: 14px;
  color: ${BRAND.primary};
  background: rgba(248, 86, 6, 0.1);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(248, 86, 6, 0.2);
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

// Modal Styled Components
const ModalBackdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 24px;
`;

const ModalPanel = styled(motion.div)`
  background: #fff;
  border-radius: 16px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid ${BRAND.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ModalTitle = styled.h3`
  font-size: 16px;
  font-weight: 700;
  color: ${BRAND.text};
  margin: 0;
`;

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  color: ${BRAND.muted};
  cursor: pointer;
  padding: 6px;
  border-radius: 50%;
  
  &:hover {
    background: #f0f0f0;
  }
`;

const ModalBody = styled.form`
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 12px;
  font-weight: 600;
  color: ${BRAND.muted};
  text-transform: uppercase;
`;

const Input = styled.input`
  padding: 10px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-color: ${BRAND.primary};
  }
`;

const Select = styled.select`
  padding: 10px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: #fff;
  cursor: pointer;
`;

const CheckboxRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
`;

const SubmitBtn = styled.button`
  background: ${BRAND.primary};
  color: #fff;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  
  &:hover {
    opacity: 0.9;
  }
`;

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    type: 'percent',
    value: '',
    minOrderValue: '',
    usageLimit: '100',
    expiresAt: '',
    isActive: true
  });

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchCoupons = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const res = await axios.get(`${backendUrl}/api/coupons`, config);
      setCoupons(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      code: '',
      type: 'percent',
      value: '',
      minOrderValue: '',
      usageLimit: '100',
      expiresAt: '',
      isActive: true
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (coupon) => {
    setEditingId(coupon._id);
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderValue: coupon.minOrderValue || '0',
      usageLimit: coupon.usageLimit || '100',
      expiresAt: coupon.expiresAt ? new Date(coupon.expiresAt).toISOString().substring(0, 10) : '',
      isActive: coupon.isActive
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this coupon?')) {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
        await axios.delete(`${backendUrl}/api/coupons/${id}`, config);
        fetchCoupons();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.put(`${backendUrl}/api/coupons/${coupon._id}`, { isActive: !coupon.isActive }, config);
      fetchCoupons();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const payload = {
        ...formData,
        code: formData.code.toUpperCase(),
        value: Number(formData.value),
        minOrderValue: Number(formData.minOrderValue) || 0,
        usageLimit: Number(formData.usageLimit) || 100,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt) : null
      };

      if (editingId) {
        await axios.put(`${backendUrl}/api/coupons/${editingId}`, payload, config);
      } else {
        await axios.post(`${backendUrl}/api/coupons`, payload, config);
      }
      setModalOpen(false);
      fetchCoupons();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save coupon');
    }
  };

  return (
    <Container>
      <HeaderRow>
        <Title>Coupon Settings</Title>
        <AddBtn onClick={handleOpenAdd}>
          <Plus size={16} /> Add Coupon
        </AddBtn>
      </HeaderRow>

      <TableCard>
        <Table>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Type</Th>
              <Th>Value</Th>
              <Th>Min Order</Th>
              <Th>Usage Ratio</Th>
              <Th>Expiry</Th>
              <Th>Active</Th>
              <Th style={{ textAlign: 'right' }}>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {coupons.map(c => (
              <Tr key={c._id}>
                <Td>
                  <CodeBadge>{c.code}</CodeBadge>
                </Td>
                <Td style={{ textTransform: 'capitalize' }}>{c.type}</Td>
                <Td style={{ fontWeight: '700' }}>
                  {c.type === 'percent' ? `${c.value}%` : `PKR ${c.value}`}
                </Td>
                <Td>PKR {c.minOrderValue || 0}</Td>
                <Td>
                  {c.usedCount || 0} / {c.usageLimit}
                </Td>
                <Td>
                  {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-PK') : 'Never'}
                </Td>
                <Td>
                  <input
                    type="checkbox"
                    checked={c.isActive}
                    onChange={() => handleToggleActive(c)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                </Td>
                <Td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <ActionBtn onClick={() => handleOpenEdit(c)}>
                      <Edit2 size={16} />
                    </ActionBtn>
                    <ActionBtn onClick={() => handleDelete(c._id)} $hoverColor={BRAND.danger}>
                      <Trash2 size={16} />
                    </ActionBtn>
                  </div>
                </Td>
              </Tr>
            ))}
            {coupons.length === 0 && (
              <tr>
                <Td colSpan={8} style={{ textAlign: 'center', color: BRAND.muted, padding: '24px' }}>
                  No coupons found. Click Add Coupon to get started.
                </Td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableCard>

      <AnimatePresence>
        {modalOpen && (
          <ModalBackdrop
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
          >
            <ModalPanel
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <ModalHeader>
                <ModalTitle>{editingId ? 'Edit Coupon' : 'Create New Coupon'}</ModalTitle>
                <CloseBtn onClick={() => setModalOpen(false)}>
                  <X size={18} />
                </CloseBtn>
              </ModalHeader>

              <ModalBody onSubmit={handleSubmit}>
                <FormGroup>
                  <Label>Coupon Code *</Label>
                  <Input
                    required
                    type="text"
                    value={formData.code}
                    onChange={e => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. SAVE20"
                    style={{ textTransform: 'uppercase' }}
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Discount Type *</Label>
                  <Select
                    value={formData.type}
                    onChange={e => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Price Amount</option>
                  </Select>
                </FormGroup>

                <FormGroup>
                  <Label>Discount Value *</Label>
                  <Input
                    required
                    type="number"
                    value={formData.value}
                    onChange={e => setFormData({ ...formData, value: e.target.value })}
                    placeholder={formData.type === 'percent' ? 'e.g. 10 for 10%' : 'e.g. 500 for PKR 500'}
                    min="1"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Minimum Order Value (PKR)</Label>
                  <Input
                    type="number"
                    value={formData.minOrderValue}
                    onChange={e => setFormData({ ...formData, minOrderValue: e.target.value })}
                    placeholder="e.g. 1500"
                    min="0"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Usage limit (Total Times)</Label>
                  <Input
                    type="number"
                    value={formData.usageLimit}
                    onChange={e => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="100"
                    min="1"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>Expiry Date</Label>
                  <Input
                    type="date"
                    value={formData.expiresAt}
                    onChange={e => setFormData({ ...formData, expiresAt: e.target.value })}
                  />
                </FormGroup>

                <CheckboxRow onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={() => {}} // handled by row click
                    style={{ cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: '13px', fontWeight: '600', color: BRAND.text }}>Active (can be used by customers)</span>
                </CheckboxRow>

                <SubmitBtn type="submit">
                  <Save size={16} /> Save Coupon
                </SubmitBtn>
              </ModalBody>
            </ModalPanel>
          </ModalBackdrop>
        )}
      </AnimatePresence>
    </Container>
  );
};

export default Coupons;
