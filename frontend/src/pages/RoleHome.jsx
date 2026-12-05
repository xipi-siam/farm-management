import { Tractor } from "lucide-react";
import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import { Alert, PageHeader, StatCard, StatGrid } from "../components/UI";
import { useI18n } from "../i18n";

export default function RoleHome() {
  const { user } = useAuth();
  const { t, num } = useI18n();
  const [farms, setFarms] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/farms")
      .then((res) => setFarms(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.roleHome.title", { name: user.name })}
        subtitle={t("admin.roleHome.subtitle", { role: t(`roles.${user.role}`) })}
      />

      {error ? (
        <Alert>{error}</Alert>
      ) : (
        <StatGrid className="max-w-sm grid-cols-1">
          <StatCard icon={Tractor} label={t("admin.roleHome.farms")} value={farms === null ? "…" : num(farms.length)} />
        </StatGrid>
      )}
    </div>
  );
}
