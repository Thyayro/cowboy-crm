import { CRMView } from "@/components/crm/CRMView";

export default function CRMPage() {
  return (
    <div className="p-8 h-[calc(100vh-4rem)] flex flex-col overflow-hidden">
      <CRMView />
    </div>
  );
}
