import { auth } from "@/lib/auth";
import { AccountSection } from "@/components/settings/account-section";
import { SheetsConnection } from "@/components/settings/sheets-connection";
import { Preferences } from "@/components/settings/preferences";

export default async function SettingsPage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-lg px-4 pt-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
      </header>

      {session?.user && <AccountSection user={session.user} />}

      <Preferences />

      <SheetsConnection />
    </div>
  );
}
