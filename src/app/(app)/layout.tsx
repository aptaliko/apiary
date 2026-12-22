import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { Header } from '@/components/ui/header';
import { getOwnerSession } from '@/lib/session';

// Every page of the app sits behind this gate: without the owner's session the browser goes to sign-in.
export default async function AppLayout({ children }: { children: ReactNode }) {
  if (!(await getOwnerSession())) redirect('/sign-in');
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 p-4">{children}</main>
    </>
  );
}
