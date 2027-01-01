"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, Save, Shield, Trash2, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { uploadImageToImgBB, validateImageFile } from "@/lib/upload-image";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";

type Role = "buyer" | "seller" | "admin";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setImage(session.user.image || "");
    }
  }, [session?.user]);

  const role = ((session?.user as { role?: Role } | undefined)?.role || "buyer") as Role;
  const roleLabel: Record<Role, string> = { buyer: "Buyer", seller: "Seller", admin: "Admin" };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      setSuccess("");
      return;
    }

    setError("");
    setSuccess("");
    setUploadingPhoto(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      setSuccess("Photo uploaded. Click Save changes to apply it to your profile.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload photo.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setImage("");
    setError("");
    setSuccess("Photo removed. Click Save changes to apply.");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedImage = image.trim();

    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const result = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage,
      });

      if (result.error) {
        setError(result.error.message || "Could not update your profile.");
        return;
      }

      setSuccess("Profile updated successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const preview = image.trim();

  return (
    <DashboardPageShell
      eyebrow="Account"
      title="Profile settings"
      description="Manage your profile photo and name. Your email and role are controlled by your account and platform permissions."
    >
      {isPending ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">
          Loading profile...
        </div>
      ) : !session ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <p className="font-semibold text-foreground">Please log in</p>
          <p className="mt-2 text-sm text-muted-foreground">You need to be logged in to manage your profile.</p>
          <Link href="/login" className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">
            Log in
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary ring-1 ring-border">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt={name || session.user.name || "Profile"} className="h-full w-full object-cover" />
                ) : (
                  <UserRound className="size-9" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate font-heading text-xl font-semibold text-foreground">{name.trim() || session.user.name || "Your name"}</p>
                <p className="truncate text-sm text-muted-foreground">{session.user.email}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border/70 pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Role</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground">
                  <Shield className="size-3.5 text-primary" />
                  {roleLabel[role]}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Email</span>
                <span className="truncate text-foreground">{session.user.email}</span>
              </div>
            </div>

            <p className="mt-6 text-xs leading-6 text-muted-foreground">
              Your photo is uploaded securely and used as your PixelMart avatar.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <p className="mb-2 block text-sm font-medium text-foreground">Profile photo</p>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-secondary/50 text-primary">
                    {preview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={preview} alt="Profile preview" className="h-full w-full object-cover" />
                    ) : (
                      <Camera className="size-8 text-muted-foreground" />
                    )}
                    {uploadingPhoto ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/70 text-xs font-medium text-foreground">
                        Uploading...
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className="hidden"
                        onChange={handlePhotoSelect}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingPhoto || saving}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-60"
                      >
                        <ImagePlus className="size-4" />
                        {uploadingPhoto ? "Uploading..." : preview ? "Change photo" : "Choose photo"}
                      </button>
                      {preview ? (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          disabled={uploadingPhoto || saving}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-destructive/20 px-4 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-60"
                        >
                          <Trash2 className="size-4" />
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <p className="text-xs leading-6 text-muted-foreground">
                      Choose a photo from your device (JPG, PNG, WEBP, or GIF, up to 10 MB).
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-foreground">Full name</label>
                <input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder="Your name"
                  className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">Email address</label>
                <input
                  value={session.user.email || ""}
                  disabled
                  className="h-11 w-full rounded-2xl border border-input bg-secondary/40 px-4 text-sm text-muted-foreground"
                />
                <p className="mt-2 text-xs text-muted-foreground">Email changes are not enabled in this version.</p>
              </div>

              {error ? <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p> : null}
              {success ? <p className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">{success}</p> : null}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving || uploadingPhoto}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  <Save className="size-4" />
                  {saving ? "Saving..." : "Save changes"}
                </button>
                <Link href="/dashboard" className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground hover:bg-secondary">
                  Back to dashboard
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
}
