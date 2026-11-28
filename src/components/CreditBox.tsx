import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  sourceTitle: string;
  sourceUrl: string;
  license: string;
  author?: string | null;
};

export default function CreditBox({ sourceTitle, sourceUrl, license, author }: Props) {
  return (
    <Card className="mt-10 gap-3 py-5 text-sm">
      <CardHeader>
        <CardTitle className="text-sm">Source</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p>
          {sourceTitle}
          {author ? ` by ${author}` : ""} ({license})
        </p>
        <p className="text-muted-foreground">Summarized with AI from the source. Changes were made.</p>
        <Button asChild variant="outline" size="sm">
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
            Read the full article
            <ExternalLink />
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
