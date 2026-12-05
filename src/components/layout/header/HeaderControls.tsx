'use client';

import React from 'react';
import { Dropdown } from '@/components/ui/Dropdown';
import { TEMPLATES, type TemplateType } from '@/lib/types/portfolio';

interface HeaderControlsProps {
  template?: TemplateType;
  onTemplateChange?: (template: TemplateType) => void;
}

export const HeaderControls: React.FC<HeaderControlsProps> = ({
  template = 'github',
  onTemplateChange,
}) => {
  const templateOptions = TEMPLATES.map(({ id, ...rest }) => ({ value: id, ...rest }));

  return (
    <Dropdown
      options={templateOptions}
      value={template}
      onChange={(val) => onTemplateChange?.(val as TemplateType)}
    />
  );
};

