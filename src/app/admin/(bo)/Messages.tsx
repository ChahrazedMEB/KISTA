export async function Messages({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const { ok, erreur } = await searchParams;
  if (erreur) return <div className="ko" role="alert">{erreur}</div>;
  if (ok) return <div className="ok" role="status">{ok}</div>;
  return null;
}
