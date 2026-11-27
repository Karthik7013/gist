type Props = {
  sourceTitle: string;
  sourceUrl: string;
  license: string;
  author?: string | null;
};

export default function CreditBox({ sourceTitle, sourceUrl, license, author }: Props) {
  return (
    <aside className="mt-10 rounded-lg border border-line bg-card p-4 text-sm">
      <p className="font-semibold">Source</p>
      <p className="mt-1">
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">
          {sourceTitle}
        </a>
        {author ? ` by ${author}` : ""} ({license})
      </p>
      <p className="mt-2 text-muted">Summarized with AI from the source. Changes were made.</p>
    </aside>
  );
}
