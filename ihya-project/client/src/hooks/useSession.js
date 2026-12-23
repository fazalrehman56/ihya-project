import { useEffect, useState } from 'react';
import { getSessionNow, subscribe } from '../services/api.js';

/** The signed-in user in this tab. Updates when someone signs in or out. */
export default function useSession() {
  const [user, setUser] = useState(getSessionNow);
  useEffect(() => subscribe(() => setUser(getSessionNow())), []);
  return user;
}
