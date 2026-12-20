import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  MALAYSIA_FEDERAL_TERRITORIES,
  MALAYSIA_STATES,
} from "@/lib/malaysia";

// Every state and federal territory, A to Z.
const ALL_PLACES = [...MALAYSIA_STATES, ...MALAYSIA_FEDERAL_TERRITORIES].sort();

const SHOW_WHEN_EMPTY = 5; // first five when nothing is typed
const SHOW_WHEN_SEARCHING = 8; // matches shown while searching

interface LocationComboboxProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
}

// A text box with a dropdown. Works with the mouse and the keyboard:
// - Type to narrow the list, or type any Malaysian place by hand.
// - Arrow Up / Down move through the list, Enter picks, Escape closes.
// - Tab moves into the list while it is open, so it can be picked by keyboard.
export function LocationCombobox({
  value,
  onChange,
  onBlur,
  placeholder,
}: LocationComboboxProps) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const query = value.trim().toLowerCase();
  const matches = query
    ? ALL_PLACES.filter((place) => place.toLowerCase().includes(query))
    : ALL_PLACES.slice(0, SHOW_WHEN_EMPTY);
  const shown = matches.slice(0, query ? SHOW_WHEN_SEARCHING : SHOW_WHEN_EMPTY);

  const pick = (place: string) => {
    onChange(place);
    setOpen(false);
    setHighlight(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => (h + 1) % Math.max(shown.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => (h <= 0 ? shown.length - 1 : h - 1));
    } else if (e.key === "Enter" && open && highlight >= 0 && shown[highlight]) {
      e.preventDefault();
      pick(shown[highlight]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setHighlight(-1);
    }
  };

  return (
    <div
      className="relative"
      // Close only when focus leaves the whole control, not when it moves
      // from the text box into the list.
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
          setHighlight(-1);
          onBlur?.();
        }
      }}
    >
      <Input
        className="pl-10 pr-10"
        placeholder={placeholder}
        value={value}
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlight(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="Show Malaysian locations"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-foreground"
        // Keep focus in the text box when the arrow is clicked.
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((o) => !o)}
      >
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover text-popover-foreground shadow-md"
        >
          {shown.length > 0 ? (
            shown.map((place, index) => (
              <li key={place} role="option" aria-selected={index === highlight}>
                <button
                  type="button"
                  className={`w-full px-3 py-2 text-left text-sm hover:bg-accent focus:bg-accent focus:outline-none ${
                    index === highlight ? "bg-accent" : ""
                  }`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(place)}
                >
                  {place}
                </button>
              </li>
            ))
          ) : (
            <li className="px-3 py-2 text-sm text-muted-foreground">
              No match. You can still type a Malaysian place.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
