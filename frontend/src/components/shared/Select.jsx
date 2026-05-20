import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, Check, Search, X, AlertCircle } from "lucide-react";

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, query }) {
  if (!query.trim()) return <span>{text}</span>;
  const re = new RegExp(`(${escapeRegex(query)})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        re.test(p) ? (
          <mark key={i} className="bg-yellow-100 text-yellow-800 rounded-[2px] px-[1px] font-semibold not-italic">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

function Avatar({ label, selected, accentColor, small }) {
  const size = small ? "w-5 h-5 text-[9px]" : "w-7 h-7 text-[11px]";
  return (
    <span className={[
      "inline-flex items-center justify-center rounded-full font-bold uppercase shrink-0",
      size,
      selected ? `bg-${accentColor}-500 text-white` : "bg-slate-100 text-slate-500",
    ].join(" ")}>
      {label.charAt(0)}
    </span>
  );
}

export default function Select({
  options,
  value,
  onChange,
  label,
  placeholder = "Select an option…",
  className = "",
  showAvatar = false,
  accentColor = "emerald",
  clearable = true,
  searchable = true,
  disabled = false,
  error,
  hint,
  emptyMessage = "No options found",
  hideFooter = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const filtered = options.filter((o) => {
    if (!searchable || !query.trim()) return true;
    const q = query.toLowerCase();
    return (
      o.label.toLowerCase().includes(q) ||
      (o.sublabel?.toLowerCase().includes(q) ?? false)
    );
  });


  useEffect(() => {
    function onMouseDown(e) {
      const target = e.target;
      const portalDropdown = document.getElementById("select-portal-dropdown");
      if (
        !containerRef.current?.contains(target) &&
        !portalDropdown?.contains(target)
      ) {
        setOpen(false);
        setQuery("");
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);


  useEffect(() => {
    if (!open) return;
    function reposition() {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setDropdownPos({
          top: rect.bottom + window.scrollY + 6,
          left: rect.left + window.scrollX,
          width: rect.width,
        });
      }
    }
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open]);

  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      listRef.current.children[activeIndex]?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  const openDropdown = useCallback(() => {
    if (disabled) return;
    if (open) {
      setOpen(false);
      setQuery("");
      setActiveIndex(-1);
      return;
    }
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + window.scrollY + 6,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
    setOpen(true);
    setQuery("");
    setActiveIndex(-1);
    if (searchable) setTimeout(() => inputRef.current?.focus(), 0);
  }, [disabled, open, searchable]);

  const selectOption = useCallback((opt) => {
    if (opt.disabled) return;
    onChange(opt);
    setOpen(false);
    setQuery("");
    setActiveIndex(-1);
  }, [onChange]);

  const clearSelection = useCallback((e) => {
    e.stopPropagation();
    onChange(null);
  }, [onChange]);

  const handleKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && filtered[activeIndex]) selectOption(filtered[activeIndex]);
        break;
      case "Escape":
        setOpen(false);
        setQuery("");
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  const handleTriggerKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openDropdown();
    }
  };

  const isEmpty = filtered.length === 0;

  const dropdown = open ? createPortal(
    <div
      id="select-portal-dropdown"
      style={{
        position: "absolute",
        top: dropdownPos.top,
        left: dropdownPos.left,
        width: dropdownPos.width,
        zIndex: 9999,
        animation: "selectDropIn 0.14s cubic-bezier(0.16,1,0.3,1)",
      }}
      className="bg-white border border-slate-200 rounded-md shadow-xl shadow-slate-200/60 overflow-hidden"
    >
      {searchable && (
        <div className="px-3 pt-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2 bg-slate-50 rounded-md px-3 py-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActiveIndex(-1); }}
              onKeyDown={handleKeyDown}
              placeholder="Type to search…"
              className="flex-1 bg-transparent text-sm text-slate-700 placeholder:text-slate-400 outline-none min-w-0"
            />
            {query && (
              <button onClick={() => setQuery("")} className="text-slate-400 hover:text-slate-600 shrink-0" tabIndex={-1}>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <ul ref={listRef} role="listbox" className="max-h-64 overflow-y-auto py-1.5 px-1.5">
        {isEmpty ? (
          <li className="px-4 py-8 text-center">
            <Search className="w-6 h-6 text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400 font-medium">{emptyMessage}</p>
            {query && <p className="text-xs text-slate-300 mt-0.5">Try a different search term</p>}
          </li>
        ) : (
          filtered.map((opt, i) => {
            const isActive = i === activeIndex;
            const isSelected = value != null && value.value === opt.value;
            const isDisabled = !!opt.disabled;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                aria-disabled={isDisabled}
                onMouseEnter={() => !isDisabled && setActiveIndex(i)}
                onClick={() => selectOption(opt)}
                className={[
                  "flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors duration-100 select-none",
                  isDisabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
                  isActive && !isDisabled ? "bg-slate-50" : "",
                  isSelected ? `bg-${accentColor}-50` : "",
                ].join(" ")}
              >
                {showAvatar && (
                  <Avatar label={opt.label} selected={isSelected} accentColor={accentColor} />
                )}
                {opt.icon && !showAvatar && (
                  <span className={`shrink-0 ${isSelected ? `text-${accentColor}-500` : "text-slate-400"}`}>
                    {opt.icon}
                  </span>
                )}
                <span className="flex flex-col min-w-0 flex-1">
                  <span className={`text-sm font-medium leading-tight truncate ${
                    isSelected ? `text-${accentColor}-700` : isDisabled ? "text-slate-400" : "text-slate-700"
                  }`}>
                    <Highlight text={opt.label} query={query} />
                  </span>
                  {opt.sublabel && (
                    <span className="text-xs text-slate-400 truncate mt-0.5 leading-tight">
                      <Highlight text={opt.sublabel} query={query} />
                    </span>
                  )}
                </span>
                {isSelected && <Check className={`w-4 h-4 ml-auto shrink-0 text-${accentColor}-500`} />}
              </li>
            );
          })
        )}
      </ul>

      {!hideFooter && !isEmpty && (
        <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">
            {filtered.length !== options.length
              ? `${filtered.length} of ${options.length}`
              : `${options.length} option${options.length !== 1 ? "s" : ""}`}
          </span>
          <span className="text-[11px] text-slate-300">↑↓ navigate · ↵ select</span>
        </div>
      )}

      <style>{`
        @keyframes selectDropIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>,
    document.body
  ) : null;

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5 select-none">
          {label}
        </label>
      )}

      {/* Trigger — border/ring now mirrors the date & text inputs exactly */}
      <button
        ref={triggerRef}
        type="button"
        onClick={openDropdown}
        onKeyDown={handleTriggerKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={[
          "w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-md",
          "bg-white border text-left outline-none transition-all duration-150",
          "text-sm font-medium shadow-sm",
          error
            ? "border-rose-400 ring-2 ring-rose-100"
            : open
            ? "border-emerald-500 ring-2 ring-emerald-100"
            : "border-slate-200 hover:border-slate-300",
          disabled ? "opacity-50 cursor-not-allowed bg-slate-50" : "cursor-pointer",
        ].join(" ")}
      >
        <span className={`flex items-center gap-2 min-w-0 flex-1 ${value ? "text-slate-800" : "text-slate-400"}`}>
          {value ? (
            <>
              {showAvatar && (
                <Avatar label={value.label} selected={false} accentColor={accentColor} small />
              )}
              {value.icon && (
                <span className="text-slate-500 shrink-0">{value.icon}</span>
              )}
              <span className="truncate">
                {value.label}
                {value.sublabel && (
                  <span className="text-slate-400 font-normal ml-1.5 text-xs">{value.sublabel}</span>
                )}
              </span>
            </>
          ) : (
            <span className="truncate">{placeholder}</span>
          )}
        </span>

        <span className="flex items-center gap-1 shrink-0">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={clearSelection}
              onKeyDown={(e) => e.key === "Enter" && clearSelection(e)}
              aria-label="Clear selection"
              className="p-0.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <span className="text-slate-400">
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </span>
      </button>

      {error ? (
        <p className="mt-1.5 text-xs text-rose-500 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      ) : null}

      {dropdown}
    </div>
  );
}