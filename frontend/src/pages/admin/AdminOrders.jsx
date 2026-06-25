// File: frontend/src/pages/admin/AdminOrders.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Download,
  Calendar,
  MapPin,
  X,
  Clock,
  User,
  ShoppingBag,
  Info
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

const statusColors = {
  Pending:    { bg: '#FEF3C7', text: '#92400E' },
  Processing: { bg: '#DBEAFE', text: '#1E40AF' },
  Shipped:    { bg: '#EDE9FE', text: '#5B21B6' },
  Delivered:  { bg: '#D1FAE5', text: '#065F46' },
  Cancelled:  { bg: '#FEE2E2', text: '#991B1B' },
};

// Styled Components
const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const TitleRow = styled.div`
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

const Select = styled.select`
  padding: 10px 16px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: #fff;
  cursor: pointer;
  
  &:focus {
    border-color: ${BRAND.primary};
  }
`;

const DateInput = styled.input`
  padding: 8px 12px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: #fff;
  color: ${BRAND.text};
`;

const SearchWrapper = styled.div`
  position: relative;
  min-width: 180px;
  flex: 1;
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

const ExportBtn = styled.button`
  background: ${BRAND.navy};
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

const StatusBadge = styled.span`
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  background: ${props => props.$colors.bg};
  color: ${props => props.$colors.text};
`;

const ViewBtn = styled.button`
  background: ${BRAND.surface};
  color: ${BRAND.primary};
  border: 1px solid ${BRAND.border};
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    background: ${BRAND.primary};
    color: #fff;
    border-color: ${BRAND.primary};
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
  max-width: 800px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid ${BRAND.border};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ModalTitle = styled.h3`
  font-size: 18px;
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

const ModalBody = styled.div`
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const SectionGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const DetailBlock = styled.div`
  background: ${BRAND.surface};
  padding: 16px;
  border-radius: 12px;
  border: 1px solid ${BRAND.border};
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const BlockTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: ${BRAND.muted};
  margin: 0;
  border-bottom: 1px solid ${BRAND.border};
  padding-bottom: 8px;
`;

const TextRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 14px;
`;

const TextLabel = styled.span`
  color: ${BRAND.muted};
`;

const TextValue = styled.span`
  color: ${BRAND.text};
  font-weight: 500;
`;

const ProductList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ProductItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid ${BRAND.border};
  padding-bottom: 12px;
  
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const ProductInfo = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const ProductThumb = styled.img`
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid ${BRAND.border};
`;

const ProductMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ProductName = styled.span`
  font-size: 14px;
  font-weight: 600;
`;

const ProductQtyColor = styled.span`
  font-size: 12px;
  color: ${BRAND.muted};
`;

const TimelineContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 8px;
`;

const TimelineItem = styled.div`
  display: flex;
  gap: 16px;
  position: relative;
  
  &:not(:last-child)::before {
    content: '';
    position: absolute;
    left: 7px;
    top: 16px;
    bottom: -16px;
    width: 2px;
    background: ${BRAND.border};
  }
`;

const TimelineDot = styled.div`
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: ${props => (props.$active ? BRAND.primary : BRAND.border)};
  flex-shrink: 0;
  z-index: 1;
`;

const TimelineContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const TimelineDate = styled.span`
  font-size: 12px;
  color: ${BRAND.muted};
`;

const TimelineNote = styled.p`
  font-size: 13px;
  color: ${BRAND.muted};
  margin: 4px 0 0 0;
  background: #f9fafb;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid ${BRAND.border};
`;

const ActionRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  margin-top: 12px;
  flex-wrap: wrap;
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 10px;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  font-size: 13px;
  outline: none;
  resize: vertical;
  
  &:focus {
    border-color: ${BRAND.primary};
  }
`;

const UpdateBtn = styled.button`
  background: ${BRAND.primary};
  color: #fff;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    opacity: 0.9;
  }
`;

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filters, setFilters] = useState({
    status: '',
    from: '',
    to: '',
    city: ''
  });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchOrders = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const res = await axios.get(`${backendUrl}/api/orders`, config);
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleExport = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const params = new URLSearchParams({ ...filters }).toString();
      const res = await axios.get(`${backendUrl}/api/orders/export?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'orders.csv';
      a.click();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async () => {
    if (!statusUpdate) return;
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const res = await axios.put(
        `${backendUrl}/api/orders/${selectedOrder._id}/status`,
        { status: statusUpdate, note: statusNote },
        config
      );
      
      // Update local detailed state
      const updatedOrderRes = await axios.get(`${backendUrl}/api/orders/${selectedOrder._id}`, config);
      setSelectedOrder(updatedOrderRes.data);
      setStatusUpdate('');
      setStatusNote('');
      fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDetail = async (order) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const { data } = await axios.get(`${backendUrl}/api/orders/${order._id}`, config);
      setSelectedOrder(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesStatus = !filters.status || o.status === filters.status;
    const matchesCity = !filters.city || o.shippingAddress?.city?.toLowerCase().includes(filters.city.toLowerCase());
    
    let matchesDate = true;
    if (filters.from) {
      matchesDate = matchesDate && new Date(o.createdAt) >= new Date(filters.from);
    }
    if (filters.to) {
      const toDate = new Date(filters.to);
      toDate.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && new Date(o.createdAt) <= toDate;
    }
    
    return matchesStatus && matchesCity && matchesDate;
  });

  return (
    <Container>
      <TitleRow>
        <Title>Orders Dashboard</Title>
        <ExportBtn onClick={handleExport}>
          <Download size={16} /> Export CSV
        </ExportBtn>
      </TitleRow>

      <FilterBar>
        <Select
          value={filters.status}
          onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
        >
          <option value="">All Statuses</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </Select>

        <DateInput
          type="date"
          value={filters.from}
          onChange={e => setFilters(prev => ({ ...prev, from: e.target.value }))}
          placeholder="From Date"
        />

        <DateInput
          type="date"
          value={filters.to}
          onChange={e => setFilters(prev => ({ ...prev, to: e.target.value }))}
          placeholder="To Date"
        />

        <SearchWrapper>
          <SearchIcon size={16} />
          <SearchInput
            placeholder="Search by city..."
            value={filters.city}
            onChange={e => setFilters(prev => ({ ...prev, city: e.target.value }))}
          />
        </SearchWrapper>
      </FilterBar>

      <TableCard>
        <Table>
          <thead>
            <tr>
              <Th>Order ID</Th>
              <Th>Customer</Th>
              <Th>Items Count</Th>
              <Th>Total Price</Th>
              <Th>Status</Th>
              <Th>City</Th>
              <Th>Date</Th>
              <Th style={{ textAlign: 'right' }}>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(o => (
              <Tr key={o._id}>
                <Td style={{ fontFamily: 'monospace', fontWeight: '600' }}>
                  #{o._id.substring(0, 8)}...
                </Td>
                <Td>{o.user?.name || 'Guest'}</Td>
                <Td>{o.items?.length || 0} items</Td>
                <Td>PKR {o.totalPrice?.toLocaleString()}</Td>
                <Td>
                  <StatusBadge $colors={statusColors[o.status] || { bg: '#E5E7EB', text: '#374151' }}>
                    {o.status}
                  </StatusBadge>
                </Td>
                <Td>{o.shippingAddress?.city || 'N/A'}</Td>
                <Td>{new Date(o.createdAt).toLocaleDateString('en-PK')}</Td>
                <Td style={{ textAlign: 'right' }}>
                  <ViewBtn onClick={() => handleOpenDetail(o)}>View</ViewBtn>
                </Td>
              </Tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <Td colSpan={8} style={{ textAlign: 'center', color: BRAND.muted, padding: '24px' }}>
                  No orders found.
                </Td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableCard>

      <AnimatePresence>
        {selectedOrder && (
          <ModalBackdrop
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOrder(null)}
          >
            <ModalPanel
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <ModalHeader>
                <ModalTitle>Order Details #{selectedOrder._id.substring(0, 8)}</ModalTitle>
                <CloseBtn onClick={() => setSelectedOrder(null)}>
                  <X size={18} />
                </CloseBtn>
              </ModalHeader>
              
              <ModalBody>
                <SectionGrid>
                  <DetailBlock>
                    <BlockTitle>Customer & Shipping Info</BlockTitle>
                    <TextRow>
                      <TextLabel>Name:</TextLabel>
                      <TextValue>{selectedOrder.shippingAddress?.name || selectedOrder.user?.name || 'N/A'}</TextValue>
                    </TextRow>
                    <TextRow>
                      <TextLabel>Email:</TextLabel>
                      <TextValue>{selectedOrder.shippingAddress?.email || selectedOrder.user?.email || 'N/A'}</TextValue>
                    </TextRow>
                    <TextRow>
                      <TextLabel>Phone:</TextLabel>
                      <TextValue>{selectedOrder.shippingAddress?.phone || 'N/A'}</TextValue>
                    </TextRow>
                    <TextRow>
                      <TextLabel>Address:</TextLabel>
                      <TextValue>{selectedOrder.shippingAddress?.address || 'N/A'}</TextValue>
                    </TextRow>
                    <TextRow>
                      <TextLabel>City:</TextLabel>
                      <TextValue>{selectedOrder.shippingAddress?.city || 'N/A'}</TextValue>
                    </TextRow>
                  </DetailBlock>

                  <DetailBlock>
                    <BlockTitle>Payment & Cost Breakdown</BlockTitle>
                    <TextRow>
                      <TextLabel>Payment Method:</TextLabel>
                      <TextValue>{selectedOrder.paymentMethod || 'COD'}</TextValue>
                    </TextRow>
                    <TextRow>
                      <TextLabel>Subtotal:</TextLabel>
                      <TextValue>PKR {selectedOrder.itemsPrice?.toLocaleString() || selectedOrder.subtotal?.toLocaleString() || 0}</TextValue>
                    </TextRow>
                    {selectedOrder.couponCode && (
                      <TextRow>
                        <TextLabel>Coupon Applied:</TextLabel>
                        <TextValue style={{ color: BRAND.success }}>
                          {selectedOrder.couponCode} (-PKR {selectedOrder.couponDiscount?.toLocaleString()})
                        </TextValue>
                      </TextRow>
                    )}
                    <TextRow>
                      <TextLabel>Shipping Price:</TextLabel>
                      <TextValue>PKR {selectedOrder.shippingPrice?.toLocaleString() || selectedOrder.shippingCost?.toLocaleString() || 0}</TextValue>
                    </TextRow>
                    <TextRow style={{ borderTop: `1px solid ${BRAND.border}`, paddingTop: '8px', fontWeight: '700' }}>
                      <TextLabel>Grand Total:</TextLabel>
                      <TextValue style={{ color: BRAND.primary }}>
                        PKR {selectedOrder.totalPrice?.toLocaleString() || selectedOrder.total?.toLocaleString() || 0}
                      </TextValue>
                    </TextRow>
                  </DetailBlock>
                </SectionGrid>

                <DetailBlock>
                  <BlockTitle>Ordered Products</BlockTitle>
                  <ProductList>
                    {selectedOrder.items?.map((item, idx) => (
                      <ProductItem key={item._id || idx}>
                        <ProductInfo>
                          <ProductThumb src={item.image || 'https://via.placeholder.com/48'} alt={item.name} />
                          <ProductMeta>
                            <ProductName>{item.name}</ProductName>
                            <ProductQtyColor>
                              Qty: {item.qty} {item.color && `| Color: ${item.color}`} {item.size && `| Size: ${item.size}`}
                            </ProductQtyColor>
                          </ProductMeta>
                        </ProductInfo>
                        <TextValue>PKR {(item.priceAtPurchase * item.qty).toLocaleString()}</TextValue>
                      </ProductItem>
                    ))}
                  </ProductList>
                </DetailBlock>

                <DetailBlock>
                  <BlockTitle>Status History Timeline</BlockTitle>
                  <TimelineContainer>
                    {selectedOrder.statusHistory?.map((h, i) => (
                      <TimelineItem key={i}>
                        <TimelineDot $active={i === selectedOrder.statusHistory.length - 1} />
                        <TimelineContent>
                          <StatusBadge 
                            $colors={statusColors[h.status] || { bg: '#E5E7EB', text: '#374151' }}
                            style={{ alignSelf: 'flex-start' }}
                          >
                            {h.status}
                          </StatusBadge>
                          <TimelineDate>{new Date(h.updatedAt).toLocaleString('en-PK')}</TimelineDate>
                          {h.note && <TimelineNote>{h.note}</TimelineNote>}
                        </TimelineContent>
                      </TimelineItem>
                    ))}
                    {(!selectedOrder.statusHistory || selectedOrder.statusHistory.length === 0) && (
                      <TimelineItem>
                        <TimelineDot $active={true} />
                        <TimelineContent>
                          <StatusBadge $colors={statusColors[selectedOrder.status] || { bg: '#E5E7EB', text: '#374151' }} style={{ alignSelf: 'flex-start' }}>
                            {selectedOrder.status}
                          </StatusBadge>
                          <TimelineDate>{new Date(selectedOrder.createdAt).toLocaleString('en-PK')}</TimelineDate>
                        </TimelineContent>
                      </TimelineItem>
                    )}
                  </TimelineContainer>
                </DetailBlock>

                <DetailBlock>
                  <BlockTitle>Update Order Status</BlockTitle>
                  <ActionRow>
                    <Select
                      value={statusUpdate}
                      onChange={e => setStatusUpdate(e.target.value)}
                    >
                      <option value="">Select Status</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </Select>
                    <TextArea
                      placeholder="Enter update note (e.g. tracking number, delivery attempt info)..."
                      value={statusNote}
                      onChange={e => setStatusNote(e.target.value)}
                      rows={2}
                    />
                    <UpdateBtn onClick={handleUpdateStatus}>Update Status</UpdateBtn>
                  </ActionRow>
                </DetailBlock>
              </ModalBody>
            </ModalPanel>
          </ModalBackdrop>
        )}
      </AnimatePresence>
    </Container>
  );
};

export default AdminOrders;