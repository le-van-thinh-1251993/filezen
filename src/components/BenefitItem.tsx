import React from 'react';

interface BenefitItemProps {
  benefit: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({ benefit }) => {
  return (
    <li>
      <i className="fas fa-check-circle"></i> {benefit}
    </li>
  );
};

export default BenefitItem;