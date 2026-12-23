import React, { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  LogIn,
  Settings,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { IconStack } from "@/components/ui/reui-icon-stack";

function AccountSettingsForm({ user, updateUserProfile, changeUserPassword }) {
  const [name, setName] = useState(user?.name || "");
  const [investorProfile, setInvestorProfile] = useState(
    user?.investorProfile === "EXPERIENCED" ? "EXPERIENCED" : "BEGINNER"
  );
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileError, setProfileError] = useState(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMessage(null);
    setProfileError(null);

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setProfileError("Nama lengkap minimal 2 karakter.");
      return;
    }

    try {
      setProfileSaving(true);
      await updateUserProfile({ name: trimmedName, investorProfile });
      setProfileMessage("Profil dan preferensi analisis berhasil diperbarui.");
    } catch (err) {
      setProfileError(err?.message || "Gagal memperbarui profil akun.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Masukkan password saat ini untuk verifikasi.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password baru minimal 8 karakter.");
      return;
    }
    if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordError("Password baru wajib mengandung minimal 1 huruf dan 1 angka.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi password baru tidak cocok.");
      return;
    }

    try {
      setPasswordSaving(true);
      await changeUserPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password berhasil diperbarui.");
    } catch (err) {
      setPasswordError(err?.message || "Gagal memperbarui password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-6 space-y-6 pb-16">
      <div className="space-y-1 border-b border-slate-200 dark:border-white/[0.08] pb-4">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
          Pengaturan Akun
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
          Kelola identitas akun, tingkat pengalaman analisis AI, dan keamanan kata sandi.
        </p>
      </div>

      {/* Bagian 1: Profil & Preferensi AI (KF-17) */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0c0e14] p-5 sm:p-6 space-y-5"
      >
        <div className="space-y-0.5">
          <h2 className="text-sm sm:text-base font-semibold text-slate-950 dark:text-white">
            Profil & Preferensi AI
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Profil investor menentukan kedalaman bahasa dan penjelasan pada AI Financial Assistant.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Nama Lengkap
            </label>
            <input
              id="settings-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              required
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-black/40 text-sm text-slate-950 dark:text-white focus:outline-none focus:border-slate-900 dark:focus:border-white/40 transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Email
            </label>
            <input
              id="settings-email"
              type="email"
              value={user?.email || ""}
              readOnly
              disabled
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] text-sm text-slate-500 dark:text-zinc-400 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
            Profil Investor
          </span>
          <div
            role="radiogroup"
            aria-label="Pilih profil investor"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            <button
              type="button"
              role="radio"
              aria-checked={investorProfile === "BEGINNER"}
              onClick={() => setInvestorProfile("BEGINNER")}
              className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                investorProfile === "BEGINNER"
                  ? "border-slate-900 bg-slate-900/[0.04] dark:border-white dark:bg-white/[0.07]"
                  : "border-slate-200 dark:border-white/[0.1] hover:border-slate-300 dark:hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-950 dark:text-white">
                  Pemula
                </span>
                {investorProfile === "BEGINNER" && (
                  <Check className="w-4 h-4 text-slate-950 dark:text-white shrink-0" aria-hidden="true" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Bahasa sehari-hari disertai penjelasan arti rasio (PER, PBV, ROE) dan catatan risiko sederhana.
              </p>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={investorProfile === "EXPERIENCED"}
              onClick={() => setInvestorProfile("EXPERIENCED")}
              className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                investorProfile === "EXPERIENCED"
                  ? "border-slate-900 bg-slate-900/[0.04] dark:border-white dark:bg-white/[0.07]"
                  : "border-slate-200 dark:border-white/[0.1] hover:border-slate-300 dark:hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-950 dark:text-white">
                  Berpengalaman (Expert)
                </span>
                {investorProfile === "EXPERIENCED" && (
                  <Check className="w-4 h-4 text-slate-950 dark:text-white shrink-0" aria-hidden="true" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Analisis langsung, padat, dan kuantitatif pada valuasi, profitabilitas, teknikal, dan risiko tanpa definisi dasar.
              </p>
            </button>
          </div>
        </div>

        {profileError && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {profileError}
          </p>
        )}
        {profileMessage && (
          <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
            {profileMessage}
          </p>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={profileSaving}
            className="min-h-[38px] px-4 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {profileSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>

      {/* Bagian 2: Keamanan & Ubah Password */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0c0e14] p-5 sm:p-6 space-y-5"
      >
        <div className="space-y-0.5">
          <h2 className="text-sm sm:text-base font-semibold text-slate-950 dark:text-white">
            Ubah Password
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Masukkan password saat ini terlebih dahulu untuk verifikasi sebelum mengganti password baru.
          </p>
        </div>

        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="settings-current-password"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Password Saat Ini
            </label>
            <div className="relative">
              <input
                id="settings-current-password"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-black/40 text-sm text-slate-950 dark:text-white focus:outline-none focus:border-slate-900 dark:focus:border-white/40 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? "Sembunyikan password saat ini" : "Lihat password saat ini"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-new-password"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Password Baru
              </label>
              <div className="relative">
                <input
                  id="settings-new-password"
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-black/40 text-sm text-slate-950 dark:text-white focus:outline-none focus:border-slate-900 dark:focus:border-white/40 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? "Sembunyikan password baru" : "Lihat password baru"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Minimal 8 karakter dengan kombinasi huruf dan angka.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-confirm-password"
                className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  id="settings-confirm-password"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="w-full h-10 pl-3 pr-10 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-black/40 text-sm text-slate-950 dark:text-white focus:outline-none focus:border-slate-900 dark:focus:border-white/40 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Sembunyikan konfirmasi password" : "Lihat konfirmasi password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {passwordError && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {passwordError}
          </p>
        )}
        {passwordMessage && (
          <p role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
            {passwordMessage}
          </p>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={passwordSaving}
            className="min-h-[38px] px-4 rounded-lg border border-slate-300 dark:border-white/20 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {passwordSaving ? "Memverifikasi..." : "Perbarui Password"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AccountSettingsPage() {
  const {
    user,
    isAuthenticated,
    isLoading: isAuthLoading,
    openAuthModal,
    updateUserProfile,
    changeUserPassword,
  } = useAuth();

  if (isAuthLoading) {
    return <div className="min-h-[60vh]" />;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="w-full min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md flex flex-col items-center text-center gap-6">
          <div className="flex flex-col items-center gap-4">
            <IconStack aria-hidden="true" className="h-28 w-24">
              <Settings
                className="w-6 h-6 text-slate-900 dark:text-white"
                aria-hidden="true"
              />
            </IconStack>

            <div className="space-y-1.5">
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Pengaturan Akun
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 leading-relaxed max-w-sm">
                Masuk terlebih dahulu untuk mengubah profil investor dan pengaturan keamanan akun Anda.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="min-h-[38px] px-4 rounded-lg bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Login</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="min-h-[38px] px-4 rounded-lg border border-slate-300 text-slate-900 hover:bg-slate-100 dark:border-white/20 dark:text-white dark:hover:bg-white/[0.08] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Daftar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AccountSettingsForm
      key={`${user.id}-${user.updatedAt || ""}`}
      user={user}
      updateUserProfile={updateUserProfile}
      changeUserPassword={changeUserPassword}
    />
  );
}
