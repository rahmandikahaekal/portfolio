const paths: Record<string, string> = {
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  video: 'M23 7l-7 5 7 5V7zM1 5h15v14H1z',
  design: 'M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18z',
  strategy: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
};

export default function ServiceIcon({ name }: { name: string }) {
  return (
    <span className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-bg text-accent">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name] ?? paths.code} />
      </svg>
    </span>
  );
}
