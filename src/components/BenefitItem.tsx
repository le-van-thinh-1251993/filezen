import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface BenefitItemProps {
  benefit: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({ benefit }) => {
  return (
    <li className="login-benefit-item">
      <CheckCircle2 className="login-check-icon" size={20} />
      <span>{benefit}</span>
    </li>
  );
};

export default BenefitItem;