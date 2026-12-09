export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-500">
        <p>
          JobFeed © {new Date().getFullYear()}. The listings in this demo are fictional sample data, not verified live
          vacancies.
        </p>
      </div>
    </footer>
  );
}
