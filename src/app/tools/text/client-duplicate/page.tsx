import ClientDuplicateFinder from "@/features/text/components/ClientDuplicateFinder";
import { ToolLayout } from "@/components/tool-layout";

export default function ClientDuplicatePage() {
  return (
    <ToolLayout
      title="Client-Side Text Duplicate Finder"
      description="Find duplicate text lines in documents using client-side processing. Supports .txt, .docx, .xlsx files."
      accept={{}}
      multiple={false}
    >
      <div className="p-4">
        <h2 className="text-xl font-bold mb-4">Test Component</h2>
        <p>This is a test to see if the page loads.</p>
        <ClientDuplicateFinder />
      </div>
    </ToolLayout>
  );
}