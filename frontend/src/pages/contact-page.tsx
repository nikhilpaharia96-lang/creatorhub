import { LinkButton } from "@/components/ui/link-button";
import { Card } from "@/components/ui/card";
import { useDocumentTitle } from "@/lib/use-document-title";

export function ContactPage() {
  useDocumentTitle("Contact");
  const email = import.meta.env.VITE_SUPPORT_EMAIL as string | undefined;
  return (
    <div className="mx-auto max-w-[640px] px-4 py-10">
      <Card padding="lg" className="flex flex-col gap-3">
        <h1 className="type-heading-lg text-text-primary">Contact us</h1>
        {email ? (
          <>
            <p className="type-body text-text-secondary">
              For help with an order or download, email {email} and include your account email.
            </p>
            <a className="focus-ring text-text-link hover:underline" href={`mailto:${email}?subject=CreatorHub%20support`}>
              Send an email
            </a>
          </>
        ) : (
          <p className="type-body text-text-secondary">A support address has not been set up yet.</p>
        )}
        <LinkButton to="/browse" variant="secondary">Back to products</LinkButton>
      </Card>
    </div>
  );
}
