"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { uploadImageToImgBB, validateImageFile } from "@/lib/upload-image";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"idle" | "uploading" | "creating">("idle");

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [photoFile]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = e.target.files?.[0] || null;

    if (!file) {
      setPhotoFile(null);
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      e.target.value = "";
      return;
    }

    setPhotoFile(file);
  };

  const handleRemovePhoto = () => {
    setPhotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || password.length < 6) {
      setError("Password must be at least 6 characters and include one uppercase and one lowercase letter.");
      return;
    }

    setLoading(true);

    let imageUrl: string | undefined;

    try {
      if (photoFile) {
        setStep("uploading");
        imageUrl = await uploadImageToImgBB(photoFile);
      }

      setStep("creating");

      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: imageUrl,
        callbackURL: "/login",
      });

      if (error) {
        setError(error.message || "Could not create account. Please try again.");
        setLoading(false);
        setStep("idle");
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed. Please try again.");
      setLoading(false);
      setStep("idle");
      return;
    }

    router.push("/login?registered=1");
  };

  return (
    <div className="grid w-full overflow-hidden rounded-[2rem] border border-border bg-background shadow-[0_20px_80px_rgba(63,45,24,0.08)] lg:grid-cols-[1fr_1fr]">
      <div className="p-8 sm:p-10">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Create account</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Join PixelMart</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Create a buyer account to discover, purchase, and download digital products.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Full name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Profile photo <span className="font-normal text-muted-foreground">(optional)</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handlePhotoChange}
              className="hidden"
            />

            <div className="flex items-center gap-4 rounded-2xl border border-input bg-background p-4">
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-semibold text-muted-foreground">
                {photoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoPreview} alt="Profile preview" className="h-full w-full object-cover" />
                ) : (
                  (name.trim().charAt(0) || "P").toUpperCase()
                )}
              </div>

              <div className="min-w-0 flex-1">
                {photoFile ? (
                  <>
                    <p className="truncate text-sm font-medium text-foreground">{photoFile.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {(photoFile.size / (1024 * 1024)).toFixed(2)} MB · Will be uploaded to ImgBB on signup
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary"
                      >
                        Change photo
                      </button>
                      <button
                        type="button"
                        disabled={loading}
                        onClick={handleRemovePhoto}
                        className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/5"
                      >
                        <X className="size-3" />
                        Remove
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
                    >
                      <Upload className="size-3.5" />
                      Choose photo from device
                    </button>
                    <p className="mt-2 text-xs text-muted-foreground">JPG, PNG, WEBP, or GIF · Max 10 MB</p>
                  </>
                )}
              </div>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 chars, upper & lower case"
              className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>

          {error ? (
            <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {step === "uploading"
              ? "Uploading photo to ImgBB..."
              : loading || step === "creating"
                ? "Creating account..."
                : "Create account"}
          </button>
          <button
            type="button"
            onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>

      <div className="hidden bg-[linear-gradient(135deg,#dfe9e3_0%,#f8f4ee_45%,#efe4d2_100%)] p-10 lg:flex lg:flex-col lg:justify-end dark:bg-[linear-gradient(135deg,#1d2522_0%,#201f1d_45%,#2a2520_100%)]">
        <p className="max-w-sm font-heading text-3xl font-semibold leading-tight text-foreground">
          Start as a buyer. Grow into a seller when you’re ready.
        </p>
        <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
          New accounts start as buyers by default. You can apply to become a seller from your dashboard later.
        </p>
      </div>
    </div>
  );
}
