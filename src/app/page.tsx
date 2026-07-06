export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Scraper de données</h1>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        Service de scraping configurable avec export CSV / JSON. Le dashboard
        minimaliste (conçu avec Stitch) arrive en Phase 5.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">API</h2>
        <ul className="mt-3 space-y-1 font-mono text-sm text-gray-700 dark:text-gray-300">
          <li>POST /api/scrape</li>
          <li>GET&nbsp;&nbsp;/api/data</li>
          <li>GET&nbsp;&nbsp;/api/export?format=csv|json</li>
          <li>GET&nbsp;&nbsp;/api/runs</li>
          <li>GET&nbsp;&nbsp;/api/sources · POST /api/sources</li>
        </ul>
        <p className="mt-4 text-sm text-gray-500">
          Tous les endpoints requièrent l&apos;en-tête{" "}
          <code className="font-mono">Authorization: Bearer &lt;API_TOKEN&gt;</code>.
        </p>
      </section>
    </main>
  );
}
