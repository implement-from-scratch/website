import Link from 'next/link';
import Scribble from '@/components/Scribble';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <p className="label">Error 404</p>
      <h1 className="mt-3 text-[44px] font-extrabold leading-none tracking-[-0.04em]">
        This page is <Scribble>missing.</Scribble>
      </h1>
      <p className="mt-5 text-[16px] text-ink-3">The guide or chapter you asked for does not exist, or it moved.</p>
      <Link href="/" className="btn btn-lg btn-primary mt-8">
        Back to all guides
      </Link>
    </div>
  );
}
