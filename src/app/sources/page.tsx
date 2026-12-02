export const metadata = { title: "Sources and licenses" };

export default function SourcesPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl font-bold">Sources and licenses</h1>
      <p>
        Gist summarizes articles from open sources using AI. Every summary links to its original source and
        shows the license. Changes were made to the original text.
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Wikipedia:</strong> text is available under CC BY-SA 4.0. Our summaries based on Wikipedia are
          shared under the same license.
        </li>
        <li>
          <strong>Wikimedia Commons:</strong> each image shows its author and license.
        </li>
        <li>
          <strong>NASA:</strong> mostly public domain. Individual items may carry third-party credits.
        </li>
      </ul>
      <p className="text-muted-foreground">
        Found a credit problem or want something removed? Contact the site
        administrator (set CONTACT_EMAIL in .env.local).
      </p>
    </div>
  );
}
