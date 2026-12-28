import { BackLink, LegalDataMissing, LegalNotice, PageTitle } from "@/components/ui";
import { loadLegalData } from "@/lib/legal/data";
import { requireCtx } from "@/lib/session";
import { NewClientForm } from "./new-client-form";

export const metadata = { title: "Add client" };

export default async function NewClientPage() {
  await requireCtx();
  const legal = loadLegalData();
  return (
    <>
      <BackLink href="/clients">Back to clients</BackLink>
      <PageTitle title="Add client" lead="Where the client operates and how it uses AI decide which laws and checks apply." />
      {legal.ok ? (
        <>
          <NewClientForm jurisdictions={legal.data.jurisdictions} uses={legal.data.uses} />
          <div className="mt-4">
            <LegalNotice checkedOn={legal.data.checkedOn} />
          </div>
        </>
      ) : (
        <LegalDataMissing reason={legal.reason} />
      )}
    </>
  );
}
