import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api";
import { useAuth } from "../AuthContext";
import AuthShell from "../components/AuthShell";
import { Alert, Button, Input } from "../components/UI";
import { useI18n } from "../i18n";
import { ROLE_HOME } from "../roles";

export default function Register() {
  const { user, login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/auth/register", form);
      const me = await login(form.email, form.password);
      navigate(ROLE_HOME[me.role]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title={t("auth.registerTitle")}
      lead={t("auth.registerLead")}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <Link to="/login" className="font-medium text-accent hover:underline">{t("auth.login")}</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Alert>{error}</Alert>
        <Input label={t("auth.name")} autoComplete="name" required minLength={2}
          value={form.name} onChange={update("name")} />
        <Input label={t("auth.email")} type="email" autoComplete="email" required
          value={form.email} onChange={update("email")} />
        <Input label={t("auth.password")} hint={t("auth.passwordHint")} type="password" autoComplete="new-password"
          required minLength={6} maxLength={72} value={form.password} onChange={update("password")} />
        <Button type="submit" busy={busy} className="w-full">
          {busy ? t("auth.registering") : t("auth.register")}
        </Button>
      </form>
    </AuthShell>
  );
}
