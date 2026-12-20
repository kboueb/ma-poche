import { PageHeader } from "@/components/ui/PageHeader";
import MissionsDashboard from "./MissionsDashboard";

/** Accueil de l'espace Pro : encaissements, temps, missions et ce qui reste à traiter. */
export default function ProDashboardPage() {
  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
      <PageHeader title="Accueil" subtitle="Pilotage de ton activité" />
      <MissionsDashboard />
    </div>
  );
}
