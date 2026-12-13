import PageConfetti from './confetti';

export const dynamic = 'force-dynamic';

async function getPublishedPostsCount() {
  try {
    const response = await fetch(
      'https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1',
      { cache: 'no-store' },
    );

    if (!response.ok) {
      return null;
    }

    const header = response.headers.get('x-pagination-total-rows');
    if (!header) {
      return null;
    }

    const total = Number(header);
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const totalPosts = await getPublishedPostsCount();

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        fontFamily: 'sans-serif',
      }}
    >
      <PageConfetti />
      <div>
        <p>Work in progress: it's coming soon.</p>
        <p>
          Total published posts on TabNews:{' '}
          {totalPosts !== null ? totalPosts : 'Unavailable'}
        </p>
        <p>
          <a
            href="https://www.tabnews.com.br"
            target="_blank"
            rel="noopener noreferrer"
          >
            Official TabNews site
          </a>
        </p>
      </div>
    </main>
  );
}
