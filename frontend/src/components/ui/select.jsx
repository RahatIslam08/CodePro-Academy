import React from "react";

export const Select = ({ value, onValueChange, children }) => {
  // Very minimal controlled "select" wrapper – expects a native <select> inside trigger.
  return React.cloneElement(children, {
    value,
    onChange: (e) => onValueChange && onValueChange(e.target.value),
  });
};

export const SelectTrigger = React.forwardRef(
  ({ className = "", children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={`w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${className}`}
        {...props}
      >
        {children}
      </select>
    );
  }
);

SelectTrigger.displayName = "SelectTrigger";

export const SelectValue = ({ placeholder, value }) => {
  // This component is only used as a placeholder in trigger in your current form-controls;
  // the real displayed text comes from the <option> elements.
  return null;
};

export const SelectContent = ({ children }) => {
  // In this minimal implementation, options are passed directly to SelectTrigger,
  // so this component simply renders its children.
  return <>{children}</>;
};

export const SelectItem = ({ value, children }) => {
  return <option value={value}>{children}</option>;
};


