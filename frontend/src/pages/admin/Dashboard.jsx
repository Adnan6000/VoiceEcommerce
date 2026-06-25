// File: frontend/src/pages/admin/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import {
  TrendingUp,
  ShoppingCart,
  Users,
  AlertTriangle,
  DollarSign
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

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
  gap: 24px;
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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  
  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const StatCard = styled.div`
  background: #fff;
  border-radius: 12px;
  border: 1px solid ${BRAND.border};
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  box-shadow: 0 2px 4px rgba(0,0,0,0.02);
  border-left: ${props => props.$lowStockAlert ? `4px solid ${BRAND.primary}` : `1px solid ${BRAND.border}`};
`;

const StatInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const StatLabel = styled.span`
  font-size: 13px;
  color: ${BRAND.muted};
  font-weight: 500;
`;

const StatValue = styled.span`
  font-size: 28px;
  font-weight: 600;
  color: ${BRAND.text};
`;

const IconWrapper = styled.div`
  font-size: 24px;
  color: ${props => props.$color || BRAND.primary};
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.$bg || 'rgba(248, 86, 6, 0.1)'};
  padding: 10px;
  border-radius: 50%;
`;

const ChartContainer = styled.div`
  background: #fff;
  border-radius: 12px;
  border: 1px solid ${BRAND.border};
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const ChartHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

const ChartTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: ${BRAND.text};
  margin: 0;
`;

const RangeGroup = styled.div`
  display: flex;
  gap: 8px;
  background: ${BRAND.surface};
  padding: 4px;
  border-radius: 8px;
`;

const RangeBtn = styled.button`
  background: ${props => (props.$active ? BRAND.primary : 'transparent')};
  color: ${props => (props.$active ? '#fff' : BRAND.muted)};
  border: none;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    color: ${props => (props.$active ? '#fff' : BRAND.text)};
  }
`;

const BottomRowGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const TableCard = styled.div`
  background: #fff;
  border-radius: 12px;
  border: 1px solid ${BRAND.border};
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
`;

const TableTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: ${BRAND.text};
  margin: 0;
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  text-align: left;
`;

const Th = styled.th`
  padding: 12px;
  border-bottom: 1px solid ${BRAND.border};
  font-size: 13px;
  color: ${BRAND.muted};
  font-weight: 600;
`;

const Td = styled.td`
  padding: 12px;
  border-bottom: 1px solid ${BRAND.border};
  font-size: 14px;
  color: ${BRAND.text};
  vertical-align: middle;
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  background: ${props => props.$colors.bg};
  color: ${props => props.$colors.text};
`;

const ProductImg = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid ${BRAND.border};
`;

const ProductCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    ordersToday: 0,
    totalCustomers: 0,
    lowStockCount: 0
  });
  const [chartData, setChartData] = useState([]);
  const [chartRange, setChartRange] = useState('7d');
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  
  const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchStats = async () => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      
      // Fetch cards metrics
      const statsRes = await axios.get(`${backendUrl}/api/admin/stats`, config);
      setStats(statsRes.data);

      // Fetch top products
      const topRes = await axios.get(`${backendUrl}/api/admin/top-products`, config);
      setTopProducts(topRes.data);

      // Fetch recent orders
      const ordersRes = await axios.get(`${backendUrl}/api/orders`, config);
      // Take first 6 orders
      setRecentOrders(ordersRes.data.slice(0, 6));
    } catch (err) {
      console.error('Error fetching dashboard stats', err);
    }
  };

  const fetchChartData = async (range) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || '';
      const chartRes = await axios.get(`${backendUrl}/api/admin/revenue-chart?range=${range}`, config);
      setChartData(chartRes.data);
    } catch (err) {
      console.error('Error fetching chart data', err);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchChartData(chartRange);
  }, [chartRange]);

  return (
    <Container>
      <HeaderRow>
        <Title>Dashboard Overview</Title>
      </HeaderRow>
      
      <StatsGrid>
        <StatCard>
          <StatInfo>
            <StatLabel>Total Revenue</StatLabel>
            <StatValue>PKR {stats.totalRevenue?.toLocaleString()}</StatValue>
          </StatInfo>
          <IconWrapper $color={BRAND.success} $bg="rgba(0, 176, 116, 0.1)">
            <DollarSign size={20} />
          </IconWrapper>
        </StatCard>

        <StatCard>
          <StatInfo>
            <StatLabel>Orders Today</StatLabel>
            <StatValue>{stats.ordersToday}</StatValue>
          </StatInfo>
          <IconWrapper $color={BRAND.info} $bg="rgba(37, 99, 235, 0.1)">
            <ShoppingCart size={20} />
          </IconWrapper>
        </StatCard>

        <StatCard>
          <StatInfo>
            <StatLabel>Total Customers</StatLabel>
            <StatValue>{stats.totalCustomers}</StatValue>
          </StatInfo>
          <IconWrapper $color={BRAND.warning} $bg="rgba(245, 158, 11, 0.1)">
            <Users size={20} />
          </IconWrapper>
        </StatCard>

        <StatCard $lowStockAlert={stats.lowStockCount > 0}>
          <StatInfo>
            <StatLabel>Low Stock Alerts</StatLabel>
            <StatValue style={{ color: stats.lowStockCount > 0 ? BRAND.primary : BRAND.text }}>
              {stats.lowStockCount}
            </StatValue>
          </StatInfo>
          <IconWrapper 
            $color={stats.lowStockCount > 0 ? BRAND.primary : BRAND.muted} 
            $bg={stats.lowStockCount > 0 ? 'rgba(248, 86, 6, 0.1)' : 'rgba(107, 114, 128, 0.1)'}
          >
            <AlertTriangle size={20} />
          </IconWrapper>
        </StatCard>
      </StatsGrid>

      <ChartContainer>
        <ChartHeader>
          <ChartTitle>Revenue Metrics</ChartTitle>
          <RangeGroup>
            {['7d', '30d', '90d'].map(range => (
              <RangeBtn
                key={range}
                $active={chartRange === range}
                onClick={() => setChartRange(range)}
              >
                {range.toUpperCase()}
              </RangeBtn>
            ))}
          </RangeGroup>
        </ChartHeader>
        
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: BRAND.muted }} />
            <YAxis tick={{ fontSize: 11, fill: BRAND.muted }} />
            <Tooltip formatter={(v) => `PKR ${v.toLocaleString()}`} />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke={BRAND.primary} 
              strokeWidth={2} 
              dot={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartContainer>

      <BottomRowGrid>
        <TableCard>
          <TableTitle>Top Selling Products</TableTitle>
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th>Rank</Th>
                  <Th>Product</Th>
                  <Th>Units Sold</Th>
                  <Th>Revenue</Th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, idx) => (
                  <tr key={p._id || idx}>
                    <Td style={{ fontWeight: '700' }}>#{idx + 1}</Td>
                    <Td>
                      <ProductCell>
                        <ProductImg src={p.image || 'https://via.placeholder.com/40'} alt={p.name} />
                        <span>{p.name}</span>
                      </ProductCell>
                    </Td>
                    <Td>{p.units}</Td>
                    <Td>PKR {p.revenue?.toLocaleString()}</Td>
                  </tr>
                ))}
                {topProducts.length === 0 && (
                  <tr>
                    <Td colSpan={4} style={{ textAlign: 'center', color: BRAND.muted }}>
                      No product sales yet.
                    </Td>
                  </tr>
                )}
              </tbody>
            </Table>
          </TableWrapper>
        </TableCard>

        <TableCard>
          <TableTitle>Recent Orders</TableTitle>
          <TableWrapper>
            <Table>
              <thead>
                <tr>
                  <Th>Order ID</Th>
                  <Th>Customer</Th>
                  <Th>Total</Th>
                  <Th>Status</Th>
                  <Th>Date</Th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <Td style={{ fontFamily: 'monospace' }}>
                      #{o._id.substring(0, 8)}...
                    </Td>
                    <Td>{o.user?.name || 'Guest'}</Td>
                    <Td>PKR {o.totalPrice?.toLocaleString()}</Td>
                    <Td>
                      <StatusBadge $colors={statusColors[o.status] || { bg: '#E5E7EB', text: '#374151' }}>
                        {o.status}
                      </StatusBadge>
                    </Td>
                    <Td>
                      {new Date(o.createdAt).toLocaleDateString('en-PK')}
                    </Td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr>
                    <Td colSpan={5} style={{ textAlign: 'center', color: BRAND.muted }}>
                      No orders received yet.
                    </Td>
                  </tr>
                )}
              </tbody>
            </Table>
          </TableWrapper>
        </TableCard>
      </BottomRowGrid>
    </Container>
  );
};

export default Dashboard;
