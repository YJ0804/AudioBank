import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { LogIn, LogOut } from 'lucide-react';

export function AuthButton() {
  const [user] = useAuthState(auth);

  const login = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider);
  };

  const logout = () => signOut(auth);

  if (user) {
    return (
      <button
        onClick={logout}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80"
      >
        <LogOut className="w-4 h-4" />
        登出
      </button>
    );
  }

  return (
    <button
      onClick={login}
      className="flex items-center gap-2 px-6 py-2 bg-natural-primary text-white rounded-full font-medium tracking-wide transition-transform hover:scale-105 active:scale-95 shadow-sm shadow-natural-primary/20"
    >
      <LogIn className="w-4 h-4" />
      Google 登入
    </button>
  );
}
