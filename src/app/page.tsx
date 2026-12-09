export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 px-5 py-10">
      <header>
        <h1 className="text-4xl font-bold text-leaf-700">BhaavGhar</h1>
        <p className="mt-1 text-lg">MandiSetu: Net Realization &amp; Market Decision Engine</p>
      </header>
      <section className="rounded-2xl border-2 border-leaf-600 bg-white p-5 text-lg leading-relaxed">
        <p>
          The headline mandi price is not what you take home. BhaavGhar subtracts freight, hamali,
          commission, cess and transit loss, then tells you which option really pays more.
        </p>
      </section>
      <p className="text-sm text-soil-900/70">Decision engine and UI are being built step by step.</p>
    </main>
  );
}
