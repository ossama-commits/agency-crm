"use client";

import React, { useState } from "react";
import { CannedScript } from "@/types/radar";
import { Portal } from "@/components/common/Portal";
import { SelectionMenuBuilder } from "@/components/radar/SelectionMenuBuilder";
import { parseScriptContent, serializeSelectionMenuScript } from "@/lib/chatCards";
import {
  Zap,
  X,
  Plus,
  Trash2,
  Edit2,
  Check,
  Search,
  Loader2,
  ListChecks,
} from "lucide-react";

interface ManageScriptsModalProps {
  isOpen: boolean;
  onClose: () => void;
  scripts: CannedScript[];
  onAddScript: (script: Omit<CannedScript, "id">) => void | Promise<unknown>;
  onUpdateScript: (script: CannedScript) => void | Promise<unknown>;
  onDeleteScript: (scriptId: string) => void | Promise<unknown>;
}

export function ManageScriptsModal({
  isOpen,
  onClose,
  scripts,
  onAddScript,
  onUpdateScript,
  onDeleteScript,
}: ManageScriptsModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingScriptId, setEditingScriptId] = useState<string | null>(null);
  const [deletingScriptId, setDeletingScriptId] = useState<string | null>(null);

  // New script form fields
  const [newScriptType, setNewScriptType] = useState<"text" | "menu">("text");
  const [newTitle, setNewTitle] = useState("");
  const [newShortcut, setNewShortcut] = useState("/");
  const [newContent, setNewContent] = useState("");
  const [newMenuQuestion, setNewMenuQuestion] = useState("What services are you looking for?");
  const [newMenuOptions, setNewMenuOptions] = useState<string[]>([
    "Ghostwriting",
    "Publishing",
    "Marketing",
    "Illustration",
  ]);
  const [newMenuAllowMultiple, setNewMenuAllowMultiple] = useState(true);

  // Edit fields
  const [editScriptType, setEditScriptType] = useState<"text" | "menu">("text");
  const [editTitle, setEditTitle] = useState("");
  const [editShortcut, setEditShortcut] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editMenuQuestion, setEditMenuQuestion] = useState("");
  const [editMenuOptions, setEditMenuOptions] = useState<string[]>([]);
  const [editMenuAllowMultiple, setEditMenuAllowMultiple] = useState(true);

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setIsAdding(true);
    setEditingScriptId(null);
    setNewScriptType("text");
    setNewTitle("");
    setNewShortcut("/");
    setNewContent("");
    setNewMenuQuestion("What services are you looking for?");
    setNewMenuOptions(["Ghostwriting", "Publishing", "Marketing", "Illustration"]);
    setNewMenuAllowMultiple(true);
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newShortcut.trim()) return;

    let finalContent = newContent.trim();
    if (newScriptType === "menu") {
      if (!newMenuQuestion.trim() || newMenuOptions.length === 0) return;
      finalContent = serializeSelectionMenuScript({
        question: newMenuQuestion,
        options: newMenuOptions,
        allowMultiple: newMenuAllowMultiple,
      });
    } else if (!finalContent) {
      return;
    }

    const formattedShortcut = newShortcut.trim().startsWith("/")
      ? newShortcut.trim().toLowerCase()
      : `/${newShortcut.trim().toLowerCase()}`;

    onAddScript({
      title: newTitle.trim(),
      shortcut: formattedShortcut,
      category: newScriptType === "menu" ? "Selection Menu" : "Personal",
      content: finalContent,
    });
    setIsAdding(false);
  };

  const handleStartEdit = (script: CannedScript) => {
    setEditingScriptId(script.id);
    setIsAdding(false);
    setEditTitle(script.title);
    setEditShortcut(script.shortcut);
    const parsed = parseScriptContent(script.content);
    if (parsed.isMenu) {
      setEditScriptType("menu");
      setEditMenuQuestion(parsed.menu.question);
      setEditMenuOptions(parsed.menu.options);
      setEditMenuAllowMultiple(parsed.menu.allowMultiple);
      setEditContent("");
    } else {
      setEditScriptType("text");
      setEditContent(parsed.text);
      setEditMenuQuestion("What services are you looking for?");
      setEditMenuOptions([]);
      setEditMenuAllowMultiple(true);
    }
  };

  const handleSaveEdit = (scriptId: string) => {
    if (!editTitle.trim() || !editShortcut.trim()) return;

    let finalContent = editContent.trim();
    if (editScriptType === "menu") {
      if (!editMenuQuestion.trim() || editMenuOptions.length === 0) return;
      finalContent = serializeSelectionMenuScript({
        question: editMenuQuestion,
        options: editMenuOptions,
        allowMultiple: editMenuAllowMultiple,
      });
    } else if (!finalContent) {
      return;
    }

    const formattedShortcut = editShortcut.trim().startsWith("/")
      ? editShortcut.trim().toLowerCase()
      : `/${editShortcut.trim().toLowerCase()}`;

    onUpdateScript({
      id: scriptId,
      title: editTitle.trim(),
      shortcut: formattedShortcut,
      category: editScriptType === "menu" ? "Selection Menu" : "Personal",
      content: finalContent,
    });
    setEditingScriptId(null);
  };

  const filteredScripts = scripts.filter(s => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const parsed = parseScriptContent(s.content);
    const searchableContent = parsed.isMenu ? parsed.summary.toLowerCase() : parsed.text.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      s.shortcut.toLowerCase().includes(q) ||
      searchableContent.includes(q)
    );
  });

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full flex flex-col max-h-[85vh] text-left animate-in zoom-in-95 overflow-hidden">
          {/* Header */}
          <div className="h-16 px-6 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  My Sales Scripts Library
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!isAdding && (
                <button
                  type="button"
                  onClick={handleStartAdd}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Script</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search Toolbar */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/70 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search your scripts by title, shortcut (/intro), or content..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
            {isAdding && (
              <form
                onSubmit={handleSaveNew}
                className="p-4 rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 space-y-3 animate-in fade-in"
              >
                <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
                  <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-indigo-600" />
                    New Personal Script
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAdding(false)}
                    className="text-slate-400 hover:text-slate-600 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Script Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Quick Intro Greeting"
                      value={newTitle}
                      onChange={e => setNewTitle(e.target.value)}
                      className="w-full py-1.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Shortcut *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="/intro"
                      value={newShortcut}
                      onChange={e => setNewShortcut(e.target.value)}
                      className="w-full py-1.5 px-3 rounded-xl border border-slate-200 bg-white font-mono text-xs text-indigo-700 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    Script Format
                  </label>
                  <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 gap-1">
                    <button
                      type="button"
                      onClick={() => setNewScriptType("text")}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        newScriptType === "text"
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      Text Message
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewScriptType("menu")}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        newScriptType === "menu"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      <span>Interactive Selection Menu</span>
                    </button>
                  </div>
                </div>

                {newScriptType === "menu" ? (
                  <SelectionMenuBuilder
                    question={newMenuQuestion}
                    onQuestionChange={setNewMenuQuestion}
                    options={newMenuOptions}
                    onOptionsChange={setNewMenuOptions}
                    allowMultiple={newMenuAllowMultiple}
                    onAllowMultipleChange={setNewMenuAllowMultiple}
                  />
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Script Content *
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Type the script content that inserts into the chatbox..."
                      value={newContent}
                      onChange={e => setNewContent(e.target.value)}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                    />
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer transition"
                  >
                    Save Script
                  </button>
                </div>
              </form>
            )}

            {filteredScripts.length === 0 && !isAdding ? (
              <div className="py-12 px-6 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2.5">
                <Zap className="w-8 h-8 text-slate-300 mx-auto" />
                <h4 className="text-sm font-bold text-slate-700">
                  {scripts.length === 0 ? "Your Sales Script Library is Empty" : "No matching scripts found"}
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {scripts.length === 0
                    ? "Create personal quick-reply scripts with slash shortcuts visible only to you."
                    : "Try a different search term or create a new script."}
                </p>
                {scripts.length === 0 && (
                  <button
                    type="button"
                    onClick={handleStartAdd}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Script</span>
                  </button>
                )}
              </div>
            ) : (
              filteredScripts.map(script => {
                const isEditing = editingScriptId === script.id;

                return (
                  <div
                    key={script.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition space-y-2"
                  >
                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-600 mb-1">Script Title *</label>
                            <input
                              type="text"
                              value={editTitle}
                              onChange={e => setEditTitle(e.target.value)}
                              className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 text-xs font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-600 mb-1">Shortcut *</label>
                            <input
                              type="text"
                              value={editShortcut}
                              onChange={e => setEditShortcut(e.target.value)}
                              className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 font-mono text-xs text-indigo-700 font-bold"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1">
                            Format
                          </label>
                          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 gap-1 mb-2">
                            <button
                              type="button"
                              onClick={() => setEditScriptType("text")}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                                editScriptType === "text" ? "bg-slate-900 text-white" : "text-slate-600"
                              }`}
                            >
                              Text Message
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditScriptType("menu")}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer flex items-center gap-1 ${
                                editScriptType === "menu" ? "bg-indigo-600 text-white" : "text-slate-600"
                              }`}
                            >
                              <ListChecks className="w-3 h-3" />
                              <span>Selection Menu</span>
                            </button>
                          </div>

                          {editScriptType === "menu" ? (
                            <SelectionMenuBuilder
                              question={editMenuQuestion}
                              onQuestionChange={setEditMenuQuestion}
                              options={editMenuOptions}
                              onOptionsChange={setEditMenuOptions}
                              allowMultiple={editMenuAllowMultiple}
                              onAllowMultipleChange={setEditMenuAllowMultiple}
                              compact
                            />
                          ) : (
                            <textarea
                              rows={3}
                              value={editContent}
                              onChange={e => setEditContent(e.target.value)}
                              className="w-full py-1.5 px-2.5 rounded-lg border border-slate-200 text-xs leading-relaxed"
                            />
                          )}
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingScriptId(null)}
                            className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(script.id)}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Changes</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {(() => {
                          const parsed = parseScriptContent(script.content);
                          return (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <code className="px-2 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-xs font-bold shrink-0">
                                    {script.shortcut}
                                  </code>
                                  <h4 className="text-xs font-extrabold text-slate-900 truncate">
                                    {script.title}
                                  </h4>
                                  {parsed.isMenu && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0">
                                      <ListChecks className="w-3 h-3" />
                                      <span>Interactive Menu</span>
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(script)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                                    title="Edit script"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingScriptId === script.id}
                                    onClick={async () => {
                                      setDeletingScriptId(script.id);
                                      try {
                                        await onDeleteScript(script.id);
                                      } finally {
                                        setDeletingScriptId(null);
                                      }
                                    }}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-100 disabled:cursor-wait"
                                    title={deletingScriptId === script.id ? "Deleting script..." : "Delete script"}
                                  >
                                    {deletingScriptId === script.id ? (
                                      <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-600" />
                                    ) : (
                                      <Trash2 className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                              {parsed.isMenu ? (
                                <div className="space-y-1.5 pt-0.5">
                                  <p className="text-xs font-semibold text-slate-800">{parsed.menu.question}</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {parsed.menu.options.map((opt) => (
                                      <span
                                        key={opt}
                                        className="px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700"
                                      >
                                        {opt}
                                      </span>
                                    ))}
                                  </div>
                                  <span className="text-[10px] text-slate-400 block">
                                    {parsed.menu.allowMultiple ? "Customer can select multiple options" : "Single choice"}
                                  </span>
                                </div>
                              ) : (
                                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                                  {parsed.text}
                                </p>
                              )}
                            </>
                          );
                        })()}
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}
