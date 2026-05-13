export default function StorefrontPage({ params }: { params: { storeSlug: string } }) {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Store: {params.storeSlug}</h2>
      <p>Live storefront rendering is not yet implemented in this prototype.</p>
    </div>
  );
}
