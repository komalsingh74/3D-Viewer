"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertCircle,
  Box,
  Check,
  CheckCircle2,
  ChevronRight,
  CloudUpload,
  FileBox,
  LoaderCircle,
  Palette,
  RotateCcw,
  Save,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";

import ViewerCanvas from "./ViewerCanvas";
import { uploadModel } from "@/lib/modelApi";
import { getSettings, saveSettings } from "@/lib/settingsApi";

const DEFAULT_MODEL = "/models/DamagedHelmet.glb";
const DEFAULT_BACKGROUND = "#20242c";
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const BACKGROUND_SWATCHES = [
  "#111827",
  "#172554",
  "#312e81",
  "#3f1d38",
  "#20242c",
];

type Notice = {
  type: "success" | "error" | "info";
  message: string;
};

export default function ViewerStudio() {
  const [backgroundColor, setBackgroundColor] = useState(DEFAULT_BACKGROUND);
  const [wireframe, setWireframe] = useState(false);
  const [modelUrl, setModelUrl] = useState(DEFAULT_MODEL);
  const [modelName, setModelName] = useState("DamagedHelmet.glb");
  const [isCustomModel, setIsCustomModel] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const settings = await getSettings();

        if (!active) return;
        setBackgroundColor(settings.backgroundColor);
        setWireframe(settings.wireframe);
      } catch (error) {
        console.error("Settings load failed:", error);

        if (active) {
          setNotice({
            type: "error",
            message: "Saved settings could not be loaded. Showing defaults.",
          });
        }
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const handleModelUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (extension !== "glb") {
      setNotice({
        type: "error",
        message: "Please choose a .glb file. Standalone .gltf uploads are not supported.",
      });
      input.value = "";
      return;
    }

    if (file.size === 0) {
      setNotice({ type: "error", message: "The selected file is empty." });
      input.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setNotice({
        type: "error",
        message: "The file is larger than the 50 MB limit.",
      });
      input.value = "";
      return;
    }

    setIsUploading(true);
    setNotice(null);

    try {
      const uploadedModel = await uploadModel(file);

      setModelUrl(uploadedModel.fileUrl);
      setModelName(uploadedModel.originalName ?? file.name);
      setIsCustomModel(true);
      setNotice({
        type: "success",
        message: `${file.name} is ready in your viewer.`,
      });
    } catch (error) {
      console.error("Upload failed:", error);
      setNotice({
        type: "error",
        message: "Upload failed. Check the backend connection and try again.",
      });
    } finally {
      input.value = "";
      setIsUploading(false);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setNotice(null);

    try {
      await saveSettings(backgroundColor, wireframe);
      setNotice({
        type: "success",
        message: "Viewer settings saved successfully.",
      });
    } catch (error) {
      console.error("Settings save failed:", error);
      setNotice({
        type: "error",
        message: "Settings could not be saved. Check the backend connection.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setModelUrl(DEFAULT_MODEL);
    setModelName("DamagedHelmet.glb");
    setIsCustomModel(false);
    setBackgroundColor(DEFAULT_BACKGROUND);
    setWireframe(false);
    setNotice({ type: "info", message: "Viewer restored to the sample model." });
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#090b10] text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-48 left-1/3 h-[420px] w-[640px] rounded-full bg-indigo-500/[0.08] blur-[120px]" />
        <div className="absolute -right-52 top-[38%] h-[360px] w-[500px] rounded-full bg-cyan-500/[0.05] blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <header className="flex items-center justify-between border-b border-white/[0.07] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-indigo-950/40">
              <Box size={20} strokeWidth={2.2} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.16em] text-white">
                FORMA<span className="text-sky-400">.</span>
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                PRODUCT VIEWER
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 sm:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              <span className="text-xs font-medium text-emerald-300">
                Workspace ready
              </span>
            </div>
            <div className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-slate-300">
              3D
            </div>
          </div>
        </header>

        <section className="flex flex-col justify-between gap-5 py-7 sm:flex-row sm:items-end sm:py-9">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
              <span>Workspace</span>
              <ChevronRight size={13} />
              <span className="text-slate-300">3D Studio</span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[2.4rem]">
                Product studio
              </h1>
              <span className="hidden rounded-full border border-indigo-400/20 bg-indigo-400/[0.08] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-indigo-300 sm:inline-flex">
                Beta
              </span>
            </div>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              Inspect your 3D assets, tune the scene, and save a polished
              product preview.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <RotateCcw size={15} />
              <span className="hidden sm:inline">Reset scene</span>
              <span className="sm:hidden">Reset</span>
            </button>
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-950/20 transition hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {isSaving ? "Saving" : "Save settings"}
            </button>
          </div>
        </section>

        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`mb-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              notice.type === "error"
                ? "border-rose-400/20 bg-rose-400/[0.07] text-rose-200"
                : notice.type === "success"
                  ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-200"
                  : "border-sky-400/20 bg-sky-400/[0.07] text-sky-200"
            }`}
          >
            {notice.type === "error" ? (
              <AlertCircle size={17} className="shrink-0" />
            ) : notice.type === "success" ? (
              <CheckCircle2 size={17} className="shrink-0" />
            ) : (
              <Sparkles size={17} className="shrink-0" />
            )}
            <p className="min-w-0 flex-1">{notice.message}</p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded-md p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-white"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-6">
          <section className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10131a]/90 shadow-[0_24px_80px_rgba(0,0,0,0.26)]">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl border border-sky-300/10 bg-sky-300/[0.07] text-sky-300">
                    <Activity size={17} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      3D viewport
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Real-time model preview
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.13em] text-slate-400">
                    Perspective
                  </span>
                  <span className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.13em] text-slate-400">
                    WebGL
                  </span>
                </div>
              </div>

              <div className="relative mx-3 h-[360px] overflow-hidden rounded-xl border border-white/[0.07] bg-[#11141c] sm:h-[500px] lg:h-[560px]">
                <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-lg border border-white/10 bg-[#090b10]/70 px-2.5 py-1.5 backdrop-blur-md">
                  <span className="size-1.5 rounded-full bg-sky-300 shadow-[0_0_10px_rgba(125,211,252,0.85)]" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-300">
                    Live preview
                  </span>
                </div>
                <ViewerCanvas
                  backgroundColor={backgroundColor}
                  wireframe={wireframe}
                  modelUrl={modelUrl}
                />
                <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border border-white/10 bg-[#090b10]/75 px-3.5 py-2 text-[10px] text-slate-300 shadow-xl backdrop-blur-md sm:gap-4 sm:px-4 sm:text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-100">Drag</span>
                    to orbit
                  </span>
                  <span className="h-3 w-px bg-white/15" />
                  <span>
                    <span className="font-semibold text-slate-100">Scroll</span>
                    {" "}to zoom
                  </span>
                  <span className="hidden h-3 w-px bg-white/15 sm:block" />
                  <span className="hidden sm:inline">
                    <span className="font-semibold text-slate-100">Right-click</span>
                    {" "}to pan
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-slate-300">
                    <FileBox size={19} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">
                      {modelName}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="uppercase tracking-wider">GLB</span>
                      <span className="size-1 rounded-full bg-slate-600" />
                      {isCustomModel ? "Uploaded asset" : "Sample asset"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-400/15 bg-emerald-400/[0.05] px-2.5 py-1.5 sm:self-auto">
                  <Check size={13} className="text-emerald-300" />
                  <span className="text-[11px] font-medium text-emerald-200">
                    Controls ready
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.07] bg-[#10131a]/75 px-4 py-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                  Asset
                </p>
                <p className="mt-1.5 truncate text-sm font-medium text-slate-200">
                  {modelName}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-[#10131a]/75 px-4 py-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                  Display mode
                </p>
                <p className="mt-1.5 text-sm font-medium text-slate-200">
                  {wireframe ? "Wireframe" : "Solid material"}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-[#10131a]/75 px-4 py-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                  Background
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-200">
                  <span
                    className="size-3 rounded-full border border-white/20"
                    style={{ backgroundColor }}
                  />
                  {backgroundColor.toUpperCase()}
                </p>
              </div>
            </div>
          </section>

          <aside className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10131a]/90 shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
            <div className="border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Settings2 size={17} className="text-sky-300" />
                  <h2 className="text-sm font-semibold text-white">
                    Scene settings
                  </h2>
                </div>
                <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-500">
                  Inspector
                </span>
              </div>
              <p className="mt-1.5 pl-[27px] text-xs text-slate-500">
                Fine-tune your product preview
              </p>
            </div>

            <div className="flex-1 space-y-6 p-5">
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-[13px] font-semibold text-slate-200">
                      Model file
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Upload a GLB asset to inspect
                    </p>
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-widest text-slate-600">
                    01
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".glb,model/gltf-binary"
                  className="sr-only"
                  onChange={handleModelUpload}
                  aria-label="Choose a GLB model"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="group flex min-h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-white/[0.015] px-4 py-5 text-center transition hover:border-sky-400/50 hover:bg-sky-400/[0.035] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-wait disabled:opacity-60"
                >
                  <span className="mb-3 flex size-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition group-hover:border-sky-300/20 group-hover:text-sky-200">
                    {isUploading ? (
                      <LoaderCircle size={19} className="animate-spin" />
                    ) : (
                      <CloudUpload size={19} />
                    )}
                  </span>
                  <span className="text-sm font-medium text-slate-200">
                    {isUploading ? "Uploading model…" : "Choose a model"}
                  </span>
                  <span className="mt-1.5 text-xs text-slate-500">
                    Click to browse your files
                  </span>
                </button>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>GLB format</span>
                  <span>Maximum 50 MB</span>
                </div>
              </section>

              <section className="border-t border-white/[0.07] pt-5">
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Palette size={15} className="text-slate-400" />
                    <div>
                      <h3 className="text-[13px] font-semibold text-slate-200">
                        Background color
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Set the viewport tone
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-widest text-slate-600">
                    02
                  </span>
                </div>

                <div className="mb-3 flex items-center gap-2.5">
                  {BACKGROUND_SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setBackgroundColor(color)}
                      aria-label={`Set background color to ${color}`}
                      aria-pressed={backgroundColor.toLowerCase() === color}
                      className={`size-7 rounded-full border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                        backgroundColor.toLowerCase() === color
                          ? "border-sky-300 ring-2 ring-sky-300/25"
                          : "border-white/15 hover:scale-110 hover:border-white/40"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <label className="flex h-11 items-center gap-3 rounded-xl border border-white/[0.08] bg-black/15 px-3 transition focus-within:border-sky-400/40">
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(event) => setBackgroundColor(event.target.value)}
                    className="size-6 cursor-pointer overflow-hidden rounded-md border-0 bg-transparent p-0"
                    aria-label="Choose custom background color"
                  />
                  <span className="flex-1 font-mono text-xs font-medium tracking-wide text-slate-300">
                    {backgroundColor.toUpperCase()}
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-slate-600">
                    Custom
                  </span>
                </label>
              </section>

              <section className="border-t border-white/[0.07] pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-[13px] font-semibold text-slate-200">
                      Wireframe mode
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Reveal mesh topology
                    </p>
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-widest text-slate-600">
                    03
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setWireframe((current) => !current)}
                  aria-pressed={wireframe}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    wireframe
                      ? "border-sky-400/25 bg-sky-400/[0.06]"
                      : "border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.045]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex size-8 items-center justify-center rounded-lg ${
                        wireframe
                          ? "bg-sky-300/10 text-sky-200"
                          : "bg-white/[0.05] text-slate-400"
                      }`}
                    >
                      <Box size={16} />
                    </span>
                    <span className="text-xs font-medium text-slate-300">
                      {wireframe ? "Enabled" : "Disabled"}
                    </span>
                  </span>
                  <span
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      wireframe ? "bg-sky-400" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`absolute left-1 top-1 size-4 rounded-full bg-white shadow-sm transition-transform ${
                        wireframe ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </span>
                </button>
              </section>
            </div>

            <div className="border-t border-white/[0.07] bg-black/10 p-5">
              <button
                type="button"
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-950/20 transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                {isSaving ? "Saving settings…" : "Save settings"}
              </button>
              <p className="mt-3 text-center text-[10px] leading-4 text-slate-600">
                Your scene changes are applied instantly.
                <br />
                Save to keep them for your next visit.
              </p>
            </div>
          </aside>
        </div>

        <footer className="flex flex-col gap-2 py-6 text-[11px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>FORMA 3D Studio · Built for product storytelling</p>
          <p className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-400/80" />
            Interactive 3D workspace
          </p>
        </footer>
      </div>
    </main>
  );
}
