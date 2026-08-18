"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, Trash2, UploadCloud, X } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { deleteScreenshotAction, uploadScreenshotsAction } from "@/lib/actions/domain-actions";
import type { ScreenshotCategory, TradeScreenshot } from "@/types/domain";

const categories: ScreenshotCategory[] = ["before", "entry", "during", "exit", "review"];

export function ScreenshotManager({
  tradeId,
  screenshots
}: {
  tradeId: string;
  screenshots: TradeScreenshot[];
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedIndex(null);
      if (event.key === "ArrowRight") setSelectedIndex((index) => nextIndex(index, screenshots.length));
      if (event.key === "ArrowLeft") setSelectedIndex((index) => previousIndex(index, screenshots.length));
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [screenshots.length]);

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setFileNames(Array.from(files).map((file) => file.name));
  }

  return (
    <>
      <form
        ref={formRef}
        action={uploadScreenshotsAction}
        className={`mb-4 rounded-md border border-dashed p-3 transition ${
          dragging ? "border-cyan-300/50 bg-cyan-300/10" : "border-white/12 bg-white/[0.03]"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const files = event.dataTransfer.files;
          if (!files.length || !inputRef.current) return;
          const transfer = new DataTransfer();
          Array.from(files).forEach((file) => transfer.items.add(file));
          inputRef.current.files = transfer.files;
          handleFiles(transfer.files);
        }}
      >
        <input type="hidden" name="journalEntryId" value={tradeId} />
        <div className="grid grid-cols-[160px_1fr_auto] gap-3">
          <select name="category" className="h-10 rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-200 outline-none">
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-10 items-center justify-center gap-2 rounded-md border border-white/8 bg-surface-950 px-3 text-sm text-slate-400"
          >
            <UploadCloud className="h-4 w-4" />
            Drop images here or click to browse
          </button>
          <UploadButton />
        </div>
        <input
          ref={inputRef}
          name="screenshots"
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => handleFiles(event.target.files)}
        />
        {fileNames.length ? (
          <div className="mt-2 text-xs text-slate-500">
            Ready: {fileNames.slice(0, 3).join(", ")}{fileNames.length > 3 ? ` +${fileNames.length - 3} more` : ""}
          </div>
        ) : null}
      </form>

      <div className="grid grid-cols-5 gap-3">
        {screenshots.length ? screenshots.map((screenshot, index) => (
          <div key={screenshot.id} className="overflow-hidden rounded-md border border-white/8 bg-white/[0.03]">
            <button type="button" onClick={() => setSelectedIndex(index)} className="block w-full">
              {screenshot.publicUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={screenshot.publicUrl} alt={`${screenshot.category} screenshot`} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center text-slate-500">
                  <ImageIcon className="h-6 w-6" />
                </div>
              )}
            </button>
            <div className="flex items-center justify-between px-2 py-2">
              <span className="text-xs capitalize text-slate-400">{screenshot.category}</span>
              <form action={deleteScreenshotAction}>
                <input type="hidden" name="journalEntryId" value={tradeId} />
                <input type="hidden" name="screenshotId" value={screenshot.id} />
                <button type="submit" className="text-slate-500 hover:text-red-300" aria-label="Delete screenshot">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        )) : (
          <div className="col-span-5 flex aspect-[5/1] items-center justify-center rounded-md border border-dashed border-white/12 bg-white/[0.03] text-sm text-slate-500">
            No screenshots uploaded yet.
          </div>
        )}
      </div>

      {selectedIndex !== null && screenshots[selectedIndex] ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6">
          <button type="button" onClick={() => setSelectedIndex(null)} className="absolute right-5 top-5 rounded-md bg-white/10 p-2 text-slate-200" aria-label="Close screenshot viewer">
            <X className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => setSelectedIndex(previousIndex(selectedIndex, screenshots.length))} className="absolute left-5 rounded-md bg-white/10 p-2 text-slate-200" aria-label="Previous screenshot">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <figure className="max-h-full max-w-6xl">
            {screenshots[selectedIndex].publicUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={screenshots[selectedIndex].publicUrl} alt="Screenshot preview" className="max-h-[82vh] max-w-full rounded-md object-contain" />
            ) : null}
            <figcaption className="mt-3 text-center text-sm capitalize text-slate-300">
              {screenshots[selectedIndex].category}
            </figcaption>
          </figure>
          <button type="button" onClick={() => setSelectedIndex(nextIndex(selectedIndex, screenshots.length))} className="absolute right-5 rounded-md bg-white/10 p-2 text-slate-200" aria-label="Next screenshot">
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      ) : null}
    </>
  );
}

function UploadButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="primary" disabled={pending}>
      <UploadCloud className="h-4 w-4" />
      {pending ? "Uploading..." : "Upload"}
    </Button>
  );
}

function nextIndex(index: number | null, length: number) {
  if (index === null || length === 0) return null;
  return (index + 1) % length;
}

function previousIndex(index: number | null, length: number) {
  if (index === null || length === 0) return null;
  return (index - 1 + length) % length;
}
