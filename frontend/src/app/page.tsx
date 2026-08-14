import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect root to dashboard (which is protected by auth hooks/middleware)
  redirect('/dashboard');
}
