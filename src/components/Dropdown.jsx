import { useEffect, useRef, useState } from "react";
import { dropdownStyles } from "../styles/styles";

export default function Dropdown({
  value,
  options = [],
  onChange,
  getOptionValue = (option) => option.value,
  renderTrigger,
  renderOption,
  className = "",
  dropdownClassName = "",
  triggerClassName = "",
  align = "left",
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const selected = options.find((option) => getOptionValue(option) === value);

  function handleSelect(option) {
    onChange?.(getOptionValue(option));
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* TRIGGER */}
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full cursor-pointer ${triggerClassName}`}
      >
        {renderTrigger({ selected, open })}
      </button>

      {/* DROPDOWN */}
      {open && (
        <div
          className={`
            absolute z-50 mt-1
            ${align === "right" ? "right-0" : "left-0"}
            ${dropdownStyles.menu}
            ${dropdownClassName}
          `}
        >
          {options.map((option) => {
            const optionValue = getOptionValue(option);
            const isSelected = optionValue === value;

            return (
              <button
                key={optionValue}
                type="button"
                onClick={() => handleSelect(option)}
                className={`
                  ${dropdownStyles.option}
                  cursor-pointer
                  ${
                    isSelected
                      ? dropdownStyles.selected
                      : "text-white/70 hover:bg-purple-500/20 hover:text-white"
                  }
                `}
              >
                {renderOption({
                  option,
                  selected: isSelected,
                })}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
