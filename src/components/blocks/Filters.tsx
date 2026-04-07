import React from 'react';
import { cn } from '../../lib/utils';
import { BlockNode } from '../../types';

interface FilterProps {
  label: string;
  placeholder: string;
  field: string;
  labelStyle?: 'standard' | 'fieldset' | 'hidden';
  width?: string;
  height?: string;
  fontSize?: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  borderRadius?: string;
  padding?: string;
}

export const FilterSelect: React.FC<FilterProps> = (props) => {
  const isFieldset = props.label && props.labelStyle === 'fieldset';
  const isHidden = props.labelStyle === 'hidden' || !props.label;

  const containerClasses = cn(
    "flex flex-col transition-all duration-300 w-full",
    isFieldset && "border rounded-xl px-3 pb-2 pt-0"
  );

  const containerStyle = isFieldset ? {
    borderColor: props.borderColor,
    backgroundColor: props.backgroundColor,
    borderRadius: props.borderRadius,
  } : {};

  const inputStyle = {
    width: '100%',
    height: props.height || 'auto',
    backgroundColor: isFieldset ? 'transparent' : props.backgroundColor,
    borderColor: isFieldset ? 'transparent' : props.borderColor,
    color: props.textColor,
    fontSize: props.fontSize ? (props.fontSize.includes('px') ? props.fontSize : `${props.fontSize}px`) : '14px',
    borderRadius: isFieldset ? '0' : props.borderRadius,
    padding: props.padding || '10px 14px',
    borderWidth: isFieldset ? '0' : '1px',
    borderStyle: 'solid' as const
  };

  return (
    <div className={containerClasses} style={containerStyle}>
      {isFieldset ? (
        <legend 
          className="text-[9px] font-black text-white/40 uppercase tracking-widest px-2 ml-1"
          style={{ fontSize: props.fontSize ? `calc(${props.fontSize}px * 0.65)` : '9px' }}
        >
          {props.label}
        </legend>
      ) : !isHidden ? (
        <label 
          className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 mb-1.5"
          style={{ fontSize: props.fontSize ? `calc(${props.fontSize}px * 0.75)` : '10px' }}
        >
          {props.label}
        </label>
      ) : null}
      
      <select 
        className="outline-none transition-all focus:ring-2 focus:ring-blue-500/20 cursor-pointer appearance-none"
        style={inputStyle}
        disabled
      >
        <option>{props.placeholder || 'Selecione...'}</option>
      </select>
    </div>
  );
};

export const FilterSearch: React.FC<FilterProps> = (props) => {
  const isFieldset = props.label && props.labelStyle === 'fieldset';
  const isHidden = props.labelStyle === 'hidden' || !props.label;

  const containerClasses = cn(
    "flex flex-col transition-all duration-300 w-full h-full",
    isFieldset && "border rounded-xl px-3 pb-2 pt-0"
  );

  const containerStyle = isFieldset ? {
    borderColor: props.borderColor,
    backgroundColor: props.backgroundColor,
    borderRadius: props.borderRadius,
  } : {};

  const inputStyle = {
    width: '100%',
    height: props.height || 'auto',
    backgroundColor: isFieldset ? 'transparent' : props.backgroundColor,
    borderColor: isFieldset ? 'transparent' : props.borderColor,
    color: props.textColor,
    fontSize: props.fontSize ? (props.fontSize.includes('px') ? props.fontSize : `${props.fontSize}px`) : '14px',
    borderRadius: isFieldset ? '0' : props.borderRadius,
    padding: props.padding || '10px 14px',
    borderWidth: isFieldset ? '0' : '1px',
    borderStyle: 'solid' as const
  };

  return (
    <div className={containerClasses} style={containerStyle}>
      {isFieldset ? (
        <legend 
          className="text-[9px] font-black text-white/40 uppercase tracking-widest px-2 ml-1"
          style={{ fontSize: props.fontSize ? `calc(${props.fontSize}px * 0.65)` : '9px' }}
        >
          {props.label}
        </legend>
      ) : !isHidden ? (
        <label 
          className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 mb-1.5"
          style={{ fontSize: props.fontSize ? `calc(${props.fontSize}px * 0.75)` : '10px' }}
        >
          {props.label}
        </label>
      ) : null}
      
      <input 
        type="text"
        placeholder={props.placeholder || 'Pesquisar...'}
        className="outline-none transition-all focus:ring-2 focus:ring-blue-500/20"
        style={inputStyle}
        readOnly
      />
    </div>
  );
};
