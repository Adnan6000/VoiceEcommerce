// File: frontend/src/pages/admin/Reviews.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { Star, Check, Trash2, ShieldCheck } from 'lucide-react';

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

const TabContainer = styled.div`
  display: flex;
  gap: 12px;
  border-bottom: 2px solid ${BRAND.border};
`;

const TabBtn = styled.button`
  background: transparent;
  border: none;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 600;
  color: ${props => (props.$active ? BRAND.primary : BRAND.muted)};
  border-bottom: 2px solid ${props => (props.$active ? BRAND.primary : 'transparent')};
  cursor: pointer;
  margin-bottom: -2px;
  
  &:hover {
    color: ${BRAND.primary};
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

const ProductCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const ProductThumb = styled.img`
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid ${BRAND.border};
`;

const StarRating = styled.div`
  display: flex;
  gap: 2px;
  color: ${BRAND.gold};
`;

const VerifiedBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: ${BRAND.success};
  font-size: 11px;
  font-weight: 600;
  background: rgba(0, 176, 116, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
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

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // all | pending | approved

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchReviews = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      let url = `${backendUrl}/api/reviews`;
      
      if (activeTab === 'pending') {
        url += '?approved=false';
      } else if (activeTab === 'approved') {
        url += '?approved=true';
      }
      
      const res = await axios.get(url, config);
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [activeTab]);

  const handleApprove = async (id) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.put(`${backendUrl}/api/reviews/${id}/approve`, {}, config);
      fetchReviews();
      alert('Review approved successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
        await axios.delete(`${backendUrl}/api/reviews/${id}`, config);
        fetchReviews();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }).map((_, idx) => (
      <Star 
        key={idx} 
        size={14} 
        fill={idx < rating ? BRAND.gold : 'none'} 
        stroke={BRAND.gold} 
      />
    ));
  };

  return (
    <Container>
      <HeaderRow>
        <Title>Reviews Moderation</Title>
      </HeaderRow>

      <TabContainer>
        <TabBtn $active={activeTab === 'all'} onClick={() => setActiveTab('all')}>
          All Reviews
        </TabBtn>
        <TabBtn $active={activeTab === 'pending'} onClick={() => setActiveTab('pending')}>
          Pending Approval
        </TabBtn>
        <TabBtn $active={activeTab === 'approved'} onClick={() => setActiveTab('approved')}>
          Approved
        </TabBtn>
      </TabContainer>

      <TableCard>
        <Table>
          <thead>
            <tr>
              <Th>Product</Th>
              <Th>Reviewer</Th>
              <Th>Rating</Th>
              <Th>Review Details</Th>
              <Th>Date</Th>
              <Th>Verified</Th>
              <Th style={{ textAlign: 'right' }}>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {reviews.map(r => (
              <Tr key={r._id}>
                <Td>
                  <ProductCell>
                    <ProductThumb src={r.product?.image || 'https://via.placeholder.com/40'} alt="product" />
                    <span style={{ fontWeight: '600' }}>{r.product?.name || 'N/A'}</span>
                  </ProductCell>
                </Td>
                <Td>{r.user?.name || 'Guest'}</Td>
                <Td>
                  <StarRating>{renderStars(r.rating)}</StarRating>
                </Td>
                <Td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontWeight: '600', fontSize: '13px' }}>{r.title || 'Untitled'}</span>
                    <span style={{ color: BRAND.muted, fontSize: '13px' }}>
                      {r.body?.substring(0, 80) || r.comment?.substring(0, 80) || ''}
                      {(r.body?.length > 80 || r.comment?.length > 80) && '...'}
                    </span>
                  </div>
                </Td>
                <Td>{new Date(r.createdAt).toLocaleDateString('en-PK')}</Td>
                <Td>
                  {r.isVerifiedPurchase && (
                    <VerifiedBadge>
                      <ShieldCheck size={12} /> Yes
                    </VerifiedBadge>
                  )}
                </Td>
                <Td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    {!r.isApproved && (
                      <ActionBtn onClick={() => handleApprove(r._id)} $color={BRAND.success} $hoverColor={BRAND.success}>
                        <Check size={18} />
                      </ActionBtn>
                    )}
                    <ActionBtn onClick={() => handleDelete(r._id)} $color={BRAND.danger} $hoverColor={BRAND.danger}>
                      <Trash2 size={16} />
                    </ActionBtn>
                  </div>
                </Td>
              </Tr>
            ))}
            {reviews.length === 0 && (
              <tr>
                <Td colSpan={7} style={{ textAlign: 'center', color: BRAND.muted, padding: '24px' }}>
                  No reviews found matching the criteria.
                </Td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableCard>
    </Container>
  );
};

export default Reviews;
