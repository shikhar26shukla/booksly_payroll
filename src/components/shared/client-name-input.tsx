"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ClientService } from "@/services/client.service";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const NEW_COMPANY_VALUE = "__new__";

const fieldClassName =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500 focus:ring-2";

type ClientNameInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export function ClientNameInput({
  value,
  onChange,
  placeholder = "Select company…",
  disabled = false,
}: ClientNameInputProps) {
  const [selectKey, setSelectKey] = useState("");
  const [pendingNew, setPendingNew] = useState(false);
  const [prevValue, setPrevValue] = useState(value);
  const { data: names = [], isLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: ClientService.list,
  });

  if (value !== prevValue) {
    setPrevValue(value);
    if (value === "" && prevValue !== "") {
      if (pendingNew) {
        setPendingNew(false);
      } else {
        setSelectKey("");
      }
    } else if (value !== "" && names.includes(value)) {
      setSelectKey(value);
    }
  }

  const isCustomMode = selectKey === NEW_COMPANY_VALUE || (value !== "" && !names.includes(value));

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = e.target.value;
    if (selected === "") {
      setPendingNew(false);
      setSelectKey("");
      onChange("");
    } else if (selected === NEW_COMPANY_VALUE) {
      setPendingNew(true);
      setSelectKey(NEW_COMPANY_VALUE);
      onChange("");
    } else {
      setPendingNew(false);
      setSelectKey(selected);
      onChange(selected);
    }
  };

  return (
    <div className="space-y-2">
      <select
        className={cn(fieldClassName, disabled && "cursor-not-allowed opacity-60")}
        disabled={disabled || isLoading}
        onChange={handleSelectChange}
        value={selectKey}
      >
        <option disabled value="">
          {isLoading ? "Loading companies…" : placeholder}
        </option>
        {names.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
        <option value={NEW_COMPANY_VALUE}>+ Add new company…</option>
      </select>
      {isCustomMode && (
        <Input
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder="New company name"
          value={value}
        />
      )}
    </div>
  );
}
