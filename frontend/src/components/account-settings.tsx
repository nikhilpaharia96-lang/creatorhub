import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authApi } from "@/lib/api/auth-api";

function SettingsForm({ title, button, done, save, children }: {
  title: string; button: string; done: string;
  save: (data: FormData) => Promise<unknown>; children: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setMessage("");
    try {
      await save(new FormData(form));
      setMessage(done);
      form.querySelectorAll<HTMLInputElement>("input[type=password]").forEach((i) => (i.value = ""));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card padding="md">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <h2 className="type-title text-text-primary">{title}</h2>
        {children}
        {message ? <p role="status" className="type-caption text-text-secondary">{message}</p> : null}
        <Button type="submit" isLoading={busy}>{button}</Button>
      </form>
    </Card>
  );
}

export function AccountSettings({ name }: { name: string }) {
  const queryClient = useQueryClient();
  return (
    <>
      <SettingsForm title="Profile" button="Save name" done="Name updated."
        save={async (d) => queryClient.setQueryData(["auth", "me"], await authApi.updateProfile({ name: String(d.get("name")) }))}>
        <Input label="Name" name="name" defaultValue={name} required maxLength={120} />
      </SettingsForm>
      <SettingsForm title="Change password" button="Change password" done="Password changed."
        save={(d) => authApi.changePassword({ currentPassword: String(d.get("current")), newPassword: String(d.get("next")) })}>
        <Input label="Current password" name="current" type="password" autoComplete="current-password" required />
        <Input label="New password" name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </SettingsForm>
    </>
  );
}
