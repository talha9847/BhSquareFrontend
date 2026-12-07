import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

const normalizeOptions = (options = []) =>
  options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : option,
  );

export default function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = "Select an option",
  searchPlaceholder = "Search...",
  allLabel,
  allValue = "all",
  icon: Icon,
  className = "",
  dropdownClassName = "",
  disabled = false,
  emptyText = "No matches found",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);

  const selectedOption = normalizedOptions.find(
    (option) => option.value === value,
  );

  const isAllSelected = allLabel !== undefined && value === allValue;
  const selectedLabel = isAllSelected
    ? allLabel
    : selectedOption?.label || placeholder;

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return normalizedOptions;

    return normalizedOptions.filter((option) =>
      String(option.label).toLowerCase().includes(normalizedQuery),
    );
  }, [normalizedOptions, query]);

  const selectableOptions = useMemo(() => {
    if (allLabel === undefined) return filteredOptions;
    return [{ value: allValue, label: allLabel }, ...filteredOptions];
  }, [allLabel, allValue, filteredOptions]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  const openDropdown = () => {
    if (disabled) return;

    setQuery("");
    const selectedIndex = selectableOptions.findIndex(
      (option) => option.value === value,
    );
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  };

  const handleToggle = () => {
    if (disabled) return;
    if (isOpen) {
      setIsOpen(false);
    } else {
      openDropdown();
    }
  };

  const handleSelect = (option) => {
    onChange?.(option.value);
    setIsOpen(false);
    setQuery("");
  };

  const handleQueryChange = (event) => {
    setQuery(event.target.value);
    setHighlightedIndex(0);
  };

  const handleButtonKeyDown = (event) => {
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openDropdown();
    }
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        Math.min(prev + 1, Math.max(selectableOptions.length - 1, 0)),
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = selectableOptions[highlightedIndex];
      if (option) handleSelect(option);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  const hasSelection = isAllSelected || Boolean(selectedOption);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        onKeyDown={handleButtonKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center gap-3 bg-white border rounded-[24px] pl-6 pr-5 py-4 text-left shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a5695]/30 ${
          isOpen
            ? "border-[#1a5695]"
            : "border-slate-200 hover:border-slate-300"
        } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
      >
        {Icon && <Icon size={20} className="text-slate-300 shrink-0" />}
        <span
          className={`flex-1 truncate text-[11px] font-bold uppercase tracking-widest ${
            hasSelection ? "text-slate-700" : "text-slate-400"
          }`}
        >
          {selectedLabel}
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 ${dropdownClassName}`}
        >
          <div className="relative border-b border-slate-100 p-3">
            <Search
              size={16}
              className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300"
            />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={handleQueryChange}
              onKeyDown={handleSearchKeyDown}
              placeholder={searchPlaceholder}
              className="w-full rounded-2xl border border-transparent bg-slate-50 py-2.5 pl-10 pr-9 text-[11px] font-bold uppercase tracking-widest text-slate-700 outline-none transition-all placeholder:text-slate-300 focus:border-[#1a5695]/30 focus:bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-6 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <ul role="listbox" className="max-h-64 overflow-y-auto p-2">
            {selectableOptions.length === 0 ? (
              <li className="px-4 py-6 text-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                {emptyText}
              </li>
            ) : (
              selectableOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <li key={option.value} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(option)}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider transition-colors ${
                        isSelected
                          ? "bg-blue-50 text-[#1a5695]"
                          : isHighlighted
                            ? "bg-slate-50 text-slate-700"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      <span className="flex shrink-0 items-center gap-2">
                        {option.count !== undefined && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[9px] font-black ${
                              isSelected
                                ? "bg-white/70 text-[#1a5695]"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {option.count}
                          </span>
                        )}
                        {isSelected && <Check size={14} />}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
