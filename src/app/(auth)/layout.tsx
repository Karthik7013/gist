export const metadata = {
  title: { default: "Gist | Sign in", template: "%s | Gist" },
  description: "Sign in to save summaries",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
