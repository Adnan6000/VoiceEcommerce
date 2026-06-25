// File: frontend/src/pages/admin/Customers.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { Search, ShieldAlert, ShieldCheck, UserMinus, UserCheck } from 'lucide-react';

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

const FilterBar = styled.div`
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 12px;
  padding: 16px;
  display: flex;
  gap: 16px;
  align-items: center;
`;

const SearchWrapper = styled.div`
  position: relative;
  flex: 1;
  min-width: 240px;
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

const CustomerCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Avatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.$blocked ? '#E5E7EB' : 'rgba(248, 86, 6, 0.1)'};
  color: ${props => props.$blocked ? BRAND.muted : BRAND.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  border: 1px solid ${props => props.$blocked ? BRAND.border : 'rgba(248, 86, 6, 0.2)'};
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  background: ${props => (props.$blocked ? 'rgba(255, 59, 59, 0.15)' : 'rgba(0, 176, 116, 0.15)')};
  color: ${props => (props.$blocked ? BRAND.danger : BRAND.success)};
`;

const ActionBtn = styled.button`
  background: transparent;
  border: none;
  color: ${props => (props.$blocked ? BRAND.success : BRAND.danger)};
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${props => (props.$blocked ? BRAND.success : BRAND.danger)};
  
  &:hover {
    background: ${props => (props.$blocked ? 'rgba(0, 176, 116, 0.1)' : 'rgba(255, 59, 59, 0.1)')};
  }
`;

const Customers = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchUsers = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      let url = `${backendUrl}/api/admin/users`;
      if (debouncedSearch) {
        url += `?search=${encodeURIComponent(debouncedSearch)}`;
      }
      const res = await axios.get(url, config);
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [debouncedSearch]);

  const handleBlockToggle = async (userId) => {
    // Optimistic UI updates
    setUsers(prev => prev.map(u => {
      if (u._id === userId) {
        return { ...u, isBlocked: !u.isBlocked };
      }
      return u;
    }));

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      await axios.put(`${backendUrl}/api/admin/users/${userId}/block`, {}, config);
    } catch (err) {
      console.error(err);
      // Revert optimistic updates
      fetchUsers();
    }
  };

  const getInitials = (name) => {
    if (!name) return 'C';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return parts[0].charAt(0).toUpperCase();
  };

  return (
    <Container>
      <HeaderRow>
        <Title>Customers Database</Title>
      </HeaderRow>

      <FilterBar>
        <SearchWrapper>
          <SearchIcon size={16} />
          <SearchInput
            placeholder="Search customers by name or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </SearchWrapper>
      </FilterBar>

      <TableCard>
        <Table>
          <thead>
            <tr>
              <Th>Customer</Th>
              <Th>Email</Th>
              <Th>Orders Count</Th>
              <Th>Total Spend</Th>
              <Th>Join Date</Th>
              <Th>Status</Th>
              <Th style={{ textAlign: 'right' }}>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <Tr key={u._id}>
                <Td>
                  <CustomerCell>
                    <Avatar $blocked={u.isBlocked}>{getInitials(u.name)}</Avatar>
                    <span style={{ fontWeight: '600' }}>{u.name}</span>
                  </CustomerCell>
                </Td>
                <Td>{u.email}</Td>
                <Td>{u.orderCount || 0} orders</Td>
                <Td>PKR {u.totalSpend?.toLocaleString() || 0}</Td>
                <Td>{new Date(u.createdAt).toLocaleDateString('en-PK')}</Td>
                <Td>
                  <StatusBadge $blocked={u.isBlocked}>
                    {u.isBlocked ? 'Blocked' : 'Active'}
                  </StatusBadge>
                </Td>
                <Td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <ActionBtn 
                      $blocked={u.isBlocked} 
                      onClick={() => handleBlockToggle(u._id)}
                    >
                      {u.isBlocked ? (
                        <><UserCheck size={14} /> Unblock</>
                      ) : (
                        <><UserMinus size={14} /> Block User</>
                      )}
                    </ActionBtn>
                  </div>
                </Td>
              </Tr>
            ))}
            {users.length === 0 && (
              <tr>
                <Td colSpan={7} style={{ textAlign: 'center', color: BRAND.muted, padding: '24px' }}>
                  No customer records found.
                </Td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableCard>
    </Container>
  );
};

export default Customers;
