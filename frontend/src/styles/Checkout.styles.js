// File: frontend/src/styles/Checkout.styles.js
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const CheckoutContainer = styled.div`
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

export const ProgressWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40px;
  position: relative;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

export const ProgressLine = styled.div`
  position: absolute;
  top: 20px;
  left: 10%;
  right: 10%;
  height: 2px;
  background-color: #E2E8F0;
  z-index: 1;
`;

export const ProgressLineActive = styled.div`
  position: absolute;
  top: 20px;
  left: 10%;
  width: ${props => props.width}%;
  height: 2px;
  background-color: #00B074;
  z-index: 2;
  transition: width 0.3s ease;
`;

export const StepNode = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 5;
  flex: 1;
`;

export const StepCircle = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: ${props => props.active ? '#F85606' : props.completed ? '#00B074' : '#FFFFFF'};
  border: 2px solid ${props => props.active ? '#F85606' : props.completed ? '#00B074' : '#E2E8F0'};
  color: ${props => props.active || props.completed ? '#FFFFFF' : '#8A8A8A'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  transition: all 0.3s ease;
`;

export const StepLabel = styled.span`
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
  color: ${props => props.active ? '#F85606' : props.completed ? '#00B074' : '#8A8A8A'};
`;

export const CheckoutGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 32px;
  align-items: start;
  
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
`;

export const FormSection = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
`;

export const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 1.5px solid rgba(26,26,46,0.08);
  padding-bottom: 12px;
`;

export const FormGroup = styled.div`
  margin-bottom: 16px;
`;

export const FieldLabel = styled.label`
  display: block;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  color: #1A1A2E;
  margin-bottom: 6px;
`;

export const StyledInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  border-radius: 6px;
  border: 1.5px solid ${props => props.error ? '#FF3B3B' : 'rgba(26,26,46,0.15)'};
  font-size: 14px;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
  
  &:focus {
    border-color: ${props => props.error ? '#FF3B3B' : '#F85606'};
  }
`;

export const StyledSelect = styled.select`
  width: 100%;
  padding: 12px 16px;
  border-radius: 6px;
  border: 1.5px solid rgba(26,26,46,0.15);
  font-size: 14px;
  outline: none;
  font-family: inherit;
  cursor: pointer;
  box-sizing: border-box;
  background-color: #FFFFFF;
  
  &:focus {
    border-color: #F85606;
  }
`;

export const ErrorMsg = styled.span`
  color: #FF3B3B;
  font-size: 11px;
  font-weight: 600;
  margin-top: 4px;
  display: block;
`;

export const RowFields = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
    gap: 0;
  }
`;

export const PaymentOptionCard = styled.div`
  border: 2px solid ${props => props.selected ? '#F85606' : props.disabled ? 'rgba(26,26,46,0.04)' : 'rgba(26,26,46,0.08)'};
  background-color: ${props => props.selected ? '#FFFDFB' : props.disabled ? '#F8F9FA' : '#FFFFFF'};
  opacity: ${props => props.disabled ? 0.6 : 1};
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  
  &:hover:not(.disabled) {
    border-color: #F85606;
  }
`;

export const PaymentLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  font-weight: 700;
  color: #1A1A2E;
`;

export const Badge = styled.span`
  background-color: #E2E8F0;
  color: #8A8A8A;
  font-size: 9px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
`;

export const NoticeBox = styled.div`
  background-color: #F8F9FA;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 6px;
  padding: 16px;
  font-size: 13px;
  color: #8A8A8A;
  line-height: 1.4;
  margin-bottom: 24px;
`;

export const ButtonsRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
`;

export const BackBtn = styled.button`
  background: transparent;
  border: 1.5px solid rgba(26,26,46,0.15);
  color: #1A1A2E;
  border-radius: 6px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  
  &:hover {
    background-color: #F8F9FA;
  }
`;

export const ContinueBtn = styled.button`
  background-color: #F85606;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 12px 32px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  
  &:hover:not(:disabled) {
    background-color: #d94200;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const SummaryCard = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  position: sticky;
  top: 130px;
  box-sizing: border-box;
`;

export const SummaryItemsList = styled.div`
  max-height: 200px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(26,26,46,0.06);
  padding-bottom: 16px;
`;

export const SummaryItem = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 13px;
`;

export const SummaryItemName = styled.span`
  flex-grow: 1;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const SummaryCostRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: #8A8A8A;
  margin-bottom: 8px;
  
  &.total {
    font-size: 16px;
    font-weight: 800;
    color: #1A1A2E;
    margin-top: 12px;
    border-top: 1.5px dashed rgba(26,26,46,0.1);
    padding-top: 12px;
  }
  
  span.free {
    color: #00B074;
    font-weight: 700;
  }
`;

export const SuccessCard = styled.div`
  max-width: 500px;
  margin: 40px auto;
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 8px 30px rgba(26,26,46,0.08);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
`;

export const SuccessCheckmark = styled(motion.div)`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background-color: #E8F8F2;
  color: #00B074;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const SuccessTitle = styled.h2`
  font-size: 24px;
  font-weight: 850;
  color: #1A1A2E;
  margin: 0;
`;

export const SuccessText = styled.p`
  font-size: 14px;
  color: #8A8A8A;
  line-height: 1.5;
  margin: 0 0 8px;
`;

export const OrderRefBox = styled.div`
  background-color: #F8F9FA;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 6px;
  padding: 12px 20px;
  font-family: monospace;
  font-size: 13px;
  font-weight: 700;
  color: #1A1A2E;
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 12px;
`;

export const SuccessButtons = styled.div`
  display: flex;
  gap: 12px;
  width: 100%;
  
  a {
    flex: 1;
    padding: 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 700;
    text-decoration: none;
    text-align: center;
    box-sizing: border-box;
  }
`;

export const TrackBtn = styled(Link)`
  background-color: #F85606;
  color: #FFFFFF;
  
  &:hover {
    background-color: #d94200;
  }
`;

export const HomeBtn = styled(Link)`
  background-color: transparent;
  color: #1A1A2E;
  border: 1.5px solid #1A1A2E;
  
  &:hover {
    background-color: #F8F9FA;
  }
`;

export const SummaryPromoRow = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 12px;
  border-top: 1px solid rgba(26,26,46,0.06);
  padding-top: 12px;
`;

// FIX: This was missing and caused the checkout page to crash with a blank white screen
export const PromoBtn = styled.button`
  background-color: #F85606;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  padding: 8px 16px;

  &:hover {
    background-color: #d94200;
  }
`;
