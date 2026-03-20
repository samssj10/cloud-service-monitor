import React, { createContext, useContext, useState } from 'react';
import { Role } from '../constants/enums.js';

const RoleContext = createContext(null);

export const ROLES = ['Admin', 'Operator', 'Viewer'];

export function RoleProvider({ children, initialRole = Role.ADMIN }) {
  const [role, setRole] = useState(initialRole);

  return (
    <RoleContext.Provider value={{ role, setRole, availableRoles: ROLES }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used inside RoleProvider');
  return ctx;
}
