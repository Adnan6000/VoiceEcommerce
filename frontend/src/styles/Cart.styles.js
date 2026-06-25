// File: frontend/src/styles/Cart.styles.js
import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const CartPageContainer = styled.div`
  background-color: #F8F9FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1A1A2E;
  padding: 40px 0 80px;
  text-align: left;
`;

export const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  
  @media (max-width: 768px) {
    padding: 0 16px;
  }
`;

export const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 850;
  margin: 0 0 32px;
  
  span {
    color: #F85606;
  }
`;

export const CartGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
  
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
`;

export const ItemsSection = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const CartItemRow = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(26,26,46,0.06);
  
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

export const ItemThumbnail = styled.img`
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: contain;
  background-color: #F8F9FA;
  border: 1px solid rgba(26,26,46,0.08);
  padding: 6px;
  box-sizing: border-box;
  flex-shrink: 0;
`;

export const ItemDetails = styled.div`
  flex-grow: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const ItemName = styled(Link)`
  font-size: 15px;
  font-weight: 700;
  color: #1A1A2E;
  text-decoration: none;
  line-height: 1.3;
  display: block;
  
  &:hover {
    color: #F85606;
  }
`;

export const ItemVariants = styled.div`
  font-size: 11px;
  color: #8A8A8A;
  font-weight: 600;
`;

export const Stepper = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid rgba(26,26,46,0.12);
  border-radius: 4px;
  background-color: #FFFFFF;
  overflow: hidden;
  height: 32px;
  width: fit-content;
`;

export const StepperBtn = styled.button`
  background: transparent;
  border: none;
  color: #1A1A2E;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  &:hover:not(:disabled) {
    background-color: #F8F9FA;
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

export const StepperValue = styled.span`
  font-size: 13px;
  font-weight: 700;
  width: 36px;
  text-align: center;
`;

export const PriceGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
  min-width: 100px;
  
  @media (max-width: 480px) {
    align-items: flex-start;
    text-align: left;
    min-width: auto;
  }
`;

export const UnitPriceText = styled.span`
  font-size: 12px;
  color: #8A8A8A;
  font-weight: 600;
`;

export const LinePriceText = styled.span`
  font-size: 16px;
  font-weight: 800;
  color: #1A1A2E;
`;

export const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const RemoveButton = styled.button`
  background: transparent;
  border: none;
  color: #8A8A8A;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #FFF0F0;
    color: #FF3B3B;
  }
`;

export const SummaryCard = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: sticky;
  top: 130px;
`;

export const CardHeading = styled.h3`
  font-size: 16px;
  font-weight: 800;
  margin: 0;
  border-bottom: 1.5px solid rgba(26,26,46,0.06);
  padding-bottom: 10px;
`;

export const CostRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 550;
  color: #4A4A5A;
  
  &.total {
    font-size: 18px;
    font-weight: 800;
    color: #1A1A2E;
    margin-top: 4px;
    border-top: 1px solid rgba(26,26,46,0.06);
    padding-top: 12px;
  }
  
  &.savings {
    color: #00B074;
    font-weight: 600;
  }
  
  &.shipping {
    span.free {
      color: #00B074;
      font-weight: 700;
    }
  }
`;

export const CouponBox = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 4px;
`;

export const CouponInput = styled.input`
  flex-grow: 1;
  padding: 10px;
  border-radius: 6px;
  border: 1.5px solid rgba(26,26,46,0.15);
  font-size: 13px;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
  
  &:focus {
    border-color: #F85606;
  }
`;

export const CouponBtn = styled.button`
  background-color: #1A1A2E;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  
  &:hover {
    background-color: #2e2e4f;
  }
`;

export const CheckoutLink = styled(Link)`
  display: block;
  background-color: #F85606;
  color: #FFFFFF;
  border-radius: 6px;
  padding: 14px;
  font-size: 15px;
  font-weight: 750;
  text-decoration: none;
  text-align: center;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #d94200;
  }
`;

export const EmptyCartCard = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 80px 24px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`;

export const EmptyIconBox = styled.div`
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background-color: #F8F9FA;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(26, 26, 46, 0.2);
`;

export const StartShoppingLink = styled(Link)`
  background-color: #F85606;
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  padding: 12px 30px;
  border-radius: 6px;
  text-decoration: none;
  
  &:hover {
    background-color: #d94200;
  }
`;
