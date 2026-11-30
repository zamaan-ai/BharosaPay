import { createContext } from 'react';

/**
 * Shared auth context. Kept in its own module so the provider and hook can be
 * imported without circular dependencies.
 */
export const AuthContext = createContext(null);

export default AuthContext;