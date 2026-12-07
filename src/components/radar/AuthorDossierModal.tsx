"use client";

import React, { useState, useEffect } from "react";
import { LiveVisitor, BookProject } from "@/types/radar";
import { Portal } from "@/components/common/Portal";
import { getVisitorDisplayName } from "@/utils/visitorUtils";
import { useTaxonomies } from "@/hooks/useTaxonomies";
import { DEFAULT_GENRES } from "@/lib/taxonomies";
import {
  BookOpen,
  MapPin,
  Clock,
  Compass,
  FileText,
  CheckCircle2,
  X,
  Save,
  Check,
  Calendar,
  AlertCircle,
  Sparkles,
  Radio,
  ExternalLink,
  UserCheck,
  UserPlus,
  Plus,
  Trash2,
  BookMarked,
  Layers,
} from "lucide-react";

interface AuthorDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  visitor: LiveVisitor | null;
  onOpenFollowup?: () => void;
  onUpdateVisitorBooks?: (visitorId: string, books: BookProject[]) => void;
  onSaveCloserNotes?: (visitorId: string, notes: string) => void;
}

export function AuthorDossierModal({
  isOpen,
  onClose,
  visitor,
  onOpenFollowup,
  onUpdateVisitorBooks,
  onSaveCloserNotes,
}: AuthorDossierModalProps) {
  const [closerNotes, setCloserNotes] = useState<string>("");
  const [savedNotesMsg, setSavedNotesMsg] = useState(false);
  const { genresList, refreshTaxonomies } = useTaxonomies();

  useEffect(() => {
    if (isOpen) {
      refreshTaxonomies();
    }
  }, [isOpen, refreshTaxonomies]);

  // Multi-book state
  const [books, setBooks] = useState<BookProject[]>([]);
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookGenre, setNewBookGenre] = useState("");
  const [newBookStage, setNewBookStage] = useState("");
  const [newBookWords, setNewBookWords] = useState<number | "">("");
  const [newBookGoal, setNewBookGoal] = useState("");

  // Initialize books and closer notes from visitor
  useEffect(() => {
    if (visitor) {
      if (visitor.closerNotes) {
        setCloserNotes(visitor.closerNotes);
      } else if (visitor.leadRecord?.keyHurdleNote) {
        setCloserNotes(visitor.leadRecord.keyHurdleNote);
      } else {
        setCloserNotes("");
      }

      if (visitor.books && visitor.books.length > 0) {
        setBooks(visitor.books);
      } else if (visitor.manuscript?.genre) {
        setBooks([
          {
            id: `book-${visitor.id}-1`,
            title: visitor.manuscript.genre || "Primary Manuscript",
            genre: visitor.manuscript.genre,
            currentStage: visitor.manuscript.currentStage || "Drafting",
            estimatedWordCount: visitor.manuscript.estimatedWordCount || 0,
            publishingGoal: visitor.manuscript.publishingGoal || "",
          },
        ]);
      } else {
        setBooks([]);
      }
    }
  }, [visitor]);

  if (!isOpen || !visitor) return null;

  const handleSaveNotes = () => {
    setSavedNotesMsg(true);
    if (onSaveCloserNotes && visitor) {
      onSaveCloserNotes(visitor.id, closerNotes);
    }
    setTimeout(() => setSavedNotesMsg(false), 2000);
  };

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitor) return;
    const bookNumber = books.length + 1;
    const newBook: BookProject = {
      id: `book-${Date.now()}`,
      title: newBookTitle.trim() || `Book ${bookNumber}`,
      genre: newBookGenre || genresList[0] || DEFAULT_GENRES[0],
      currentStage: newBookStage || "Drafting",
      estimatedWordCount: Number(newBookWords) || 0,
      publishingGoal: newBookGoal.trim() || "",
    };
    const updated = [...books, newBook];
    setBooks(updated);
    setIsAddingBook(false);
    setNewBookTitle("");
    setNewBookGenre("");
    setNewBookStage("");
    setNewBookWords("");
    setNewBookGoal("");
    if (onUpdateVisitorBooks) {
      onUpdateVisitorBooks(visitor.id, updated);
    }
  };

  const handleDeleteBook = (id: string) => {
    if (!visitor) return;
    const updated = books.filter(b => b.id !== id);
    setBooks(updated);
    if (onUpdateVisitorBooks) {
      onUpdateVisitorBooks(visitor.id, updated);
    }
  };

  const totalWords = books.reduce((acc, b) => acc + (b.estimatedWordCount || 0), 0);

  const ms = visitor.manuscript;
  const displayName = getVisitorDisplayName(visitor);

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full flex flex-col max-h-[88vh] text-left animate-in zoom-in-95 overflow-hidden">
        {/* Header */}
        <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-xs shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm">{visitor.flagEmoji}</span>
                <h3 className="text-base font-extrabold text-slate-900 truncate">
                  {displayName} &mdash; Manuscript Dossier
                </h3>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                <span>{visitor.brandName}</span>
                <span>&bull;</span>
                <span>{visitor.locationCity}, {visitor.locationStateOrCountry}</span>
                <span>&bull;</span>
                <span className="font-mono text-slate-600">{visitor.localTimeZone}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Live Telemetry Banner */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-3 h-3 rounded-full shrink-0 ${
                  visitor.isOnline
                    ? visitor.isTabFocused !== false
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-amber-500"
                    : "bg-slate-300"
                }`}
              />
              <div className="min-w-0">
                <p className="font-bold text-slate-900 text-xs truncate">
                  {visitor.isOnline
                    ? visitor.isTabFocused !== false
                      ? "Visitor Active on Site"
                      : "Switched Tab (Site Open)"
                    : "Visitor Left Site"}{" "}
                  &bull;{" "}
                  <span className="font-normal text-slate-600">
                    {visitor.currentSection || visitor.currentUrl}
                  </span>
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {visitor.lastActivityDescription || `Browsing ${visitor.brandName}`} &bull; Dwell:{" "}
                  {Math.floor(visitor.dwellTimeSeconds / 60)}m ({visitor.scrollDepthPercentage}% read)
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-1 rounded-lg shrink-0">
              {visitor.currentUrl}
            </span>
          </div>

          {/* Qualified CRM Lead Banner */}
          {visitor.leadRecord ? (
            <div className="p-4 rounded-2xl bg-indigo-50/90 border border-indigo-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <strong className="text-indigo-950 text-xs font-bold">
                      Qualified Lead &bull; {visitor.leadRecord.pipelineStage}
                    </strong>
                    <span className="text-[10px] font-mono font-bold bg-indigo-200/80 text-indigo-900 px-1.5 py-0.2 rounded">
                      ${(visitor.leadRecord.dealValue ?? 0).toLocaleString()} Deal Value
                    </span>
                  </div>
                  <p className="text-[11px] text-indigo-800 mt-0.5 truncate">
                    {visitor.leadRecord.routingDestination === "myself"
                      ? `Assigned to ${visitor.leadRecord.assignedPersona} (My Queue)`
                      : "General Floor Database Pool"} &bull; Deposit: ${(visitor.leadRecord.depositRequirement ?? 0).toLocaleString()} &bull; {visitor.leadRecord.leadSource}
                  </p>
                  <p className="text-[10px] text-slate-600 italic mt-0.5 truncate">
                    &ldquo;{visitor.leadRecord.keyHurdleNote}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Follow-up Reminder Banner (if set) */}
          {visitor.followupReminder && (
            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-amber-950 text-xs">
                      Follow-up: {visitor.followupReminder.scheduledAt}
                    </strong>
                    <span className="text-[9px] font-bold uppercase bg-amber-200 text-amber-900 px-1.5 py-0.2 rounded">
                      {visitor.followupReminder.priority} Priority
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    {visitor.followupReminder.actionType} &bull; Set by {visitor.followupReminder.setByPersona}
                  </p>
                  {visitor.followupReminder.notes && (
                    <p className="text-[10px] text-slate-600 italic mt-0.5">
                      &ldquo;{visitor.followupReminder.notes}&rdquo;
                    </p>
                  )}
                </div>
              </div>
              {onOpenFollowup && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFollowup();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition cursor-pointer shadow-xs shrink-0"
                >
                  Edit Reminder
                </button>
              )}
            </div>
          )}

          {/* 1. Manuscript Specs / Multi-Book Management */}
          <div>
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Book &amp; Manuscript Specifications
                </span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-indigo-600" />
                  <span>
                    {books.length} {books.length === 1 ? "Book" : "Books"} ({totalWords.toLocaleString()} words total)
                  </span>
                </span>
              </div>

              {!isAddingBook && (
                <button
                  type="button"
                  onClick={() => {
                    setNewBookTitle(`Book ${books.length + 1}: `);
                    setIsAddingBook(true);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[11px] shadow-2xs transition flex items-center gap-1 cursor-pointer"
                  title="Add another book project for this author"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Book</span>
                </button>
              )}
            </div>

            {/* Inline Add Book Form */}
            {isAddingBook && (
              <form
                onSubmit={handleAddBook}
                className="p-4 mb-3 rounded-2xl bg-indigo-50/70 border border-indigo-200 shadow-2xs space-y-3 animate-in fade-in"
              >
                <div className="flex items-center justify-between border-b border-indigo-200/60 pb-2">
                  <div className="flex items-center gap-1.5">
                    <BookMarked className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-black text-indigo-950">
                      Add Book #{books.length + 1} to Author Dossier
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddingBook(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-700 block mb-1">
                      Book Title / Project Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Book 2: Legacy Workbook or Sequel"
                      value={newBookTitle}
                      onChange={e => setNewBookTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-700 block mb-1">
                      Genre / Category
                    </label>
                    <select
                      value={newBookGenre}
                      onChange={e => setNewBookGenre(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="">Select Genre...</option>
                      {genresList.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-700 block mb-1">
                      Drafting Stage
                    </label>
                    <select
                      value={newBookStage}
                      onChange={e => setNewBookStage(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="">Select Stage...</option>
                      <option value="Needs Ghostwriting">Needs Ghostwriting (From Scratch)</option>
                      <option value="Drafting">Drafting / In Progress</option>
                      <option value="Completed Draft">Completed Draft (Ready for Editing)</option>
                      <option value="Needs Editing">Needs Editing / Proofreading</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-700 block mb-1">
                      Estimated Word Count
                    </label>
                    <input
                      type="number"
                      step={1000}
                      placeholder="e.g. 50000"
                      value={newBookWords}
                      onChange={e => setNewBookWords(e.target.value ? Number(e.target.value) : "")}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-white text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-700 block mb-1">
                    Target Publishing &amp; Distribution Goals
                  </label>
                  <input
                    type="text"
                    value={newBookGoal}
                    onChange={e => setNewBookGoal(e.target.value)}
                    placeholder="e.g. Amazon KDP Hardcover + Kindle EPUB"
                    className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingBook(false)}
                    className="px-3 py-1.5 rounded-xl text-slate-600 hover:bg-slate-200/60 font-bold text-xs transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Book to Scope</span>
                  </button>
                </div>
              </form>
            )}

            {/* Books Cards List */}
            <div className="space-y-3">
              {books.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-slate-400">
                  <BookOpen className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-600 text-xs">No book projects recorded</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Click &ldquo;+ Add Book&rdquo; above to record a book project for this author.</p>
                </div>
              ) : books.map((b, idx) => (
                <div
                  key={b.id || idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition space-y-2.5"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-800 shadow-2xs">
                        Book #{idx + 1}
                      </span>
                      <strong className="text-xs font-extrabold text-slate-900">
                        {b.title || `Book ${idx + 1}`}
                      </strong>
                      {idx === 0 ? (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Primary
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Series Add-on
                        </span>
                      )}
                    </div>

                    {books.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteBook(b.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Remove this book"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Genre / Category</span>
                      <strong className="text-slate-900 text-xs">{b.genre}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Drafting Stage</span>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                        {b.currentStage}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Estimated Length</span>
                      <strong className="text-indigo-600 font-mono text-xs">
                        {b.estimatedWordCount.toLocaleString()} words
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Publishing Goals</span>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed truncate">
                        {b.publishingGoal || ms.publishingGoal}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Acquisition Attribution */}
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
              Inbound Acquisition Attribution
            </span>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-[11px]">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 text-[10px] block">Channel</span>
                  <strong className="text-slate-800">{visitor.referralSource}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Landing Experience</span>
                  <strong className="text-slate-800">{visitor.brandName}</strong>
                </div>
              </div>

              {visitor.searchKeyword && (
                <div className="pt-2 border-t border-slate-200/60">
                  <span className="text-slate-400 text-[10px] block">Paid Search Keyword:</span>
                  <span className="font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 block mt-0.5">
                    🔎 &ldquo;{visitor.searchKeyword}&rdquo;
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 3. Closer Notes */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Confidential Closer Notes
              </span>
              {savedNotesMsg && (
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>
            <textarea
              rows={3}
              value={closerNotes}
              onChange={e => setCloserNotes(e.target.value)}
              placeholder="Record objection notes, price elasticity, author backstory..."
              className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 text-xs text-slate-800 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
            <div className="flex items-center justify-end mt-2">
              <button
                type="button"
                onClick={handleSaveNotes}
                className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Closer Notes</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="h-16 px-6 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between shrink-0 text-xs">
          {onOpenFollowup && !visitor.followupReminder ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFollowup();
              }}
              className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Schedule Follow-up</span>
            </button>
          ) : (
            <span className="text-slate-400">Dossier ID: {visitor.id}</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 font-bold transition cursor-pointer shadow-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
    </Portal>
  );
}
