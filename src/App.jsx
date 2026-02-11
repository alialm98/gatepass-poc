import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  X,
  Filter,
  Users,
  BadgeCheck,
  BadgeX,
  RefreshCw,
} from "lucide-react";

// Proof-of-concept: Dynamic multi-select filtering + approve/deny (single + bulk) table.
// - Employee Type: Direct | Contractor | Secondment (optional)
// - Gate Pass Type: Daily | Monthly | Yearly
// - Filters are CHECKBOXES so you can pick any combination.
// - If you select none in a group, it behaves like "All" for that group.

const SEED = [
  {
    id: "REQ-1001",
    name: "Sara Al-Dosari",
    employeeId: "E-10234",
    department: "Facilities",
    employeeType: "Direct",
    gatePassType: "Monthly",
    requestedOn: "2026-02-09",
    site: "Ahmadi HO",
  },
  {
    id: "REQ-1002",
    name: "Hamad Al-Azmi",
    employeeId: "E-11802",
    department: "IT",
    employeeType: "Direct",
    gatePassType: "Yearly",
    requestedOn: "2026-02-10",
    site: "Zour Admin",
  },
  {
    id: "REQ-1003",
    name: "Maryam Al-Hajri",
    employeeId: "C-55210",
    department: "HSE",
    employeeType: "Contractor",
    gatePassType: "Daily",
    requestedOn: "2026-02-10",
    site: "Ahmadi HO",
  },
  {
    id: "REQ-1004",
    name: "Fahad Al-Rashidi",
    employeeId: "C-55931",
    department: "Maintenance",
    employeeType: "Contractor",
    gatePassType: "Monthly",
    requestedOn: "2026-02-11",
    site: "Maintenance Building",
  },
  {
    id: "REQ-1005",
    name: "Noor Al-Sabah",
    employeeId: "E-11077",
    department: "Finance",
    employeeType: "Direct",
    gatePassType: "Daily",
    requestedOn: "2026-02-11",
    site: "Ahmadi HO",
  },
  {
    id: "REQ-1006",
    name: "Yousef Al-Mutairi",
    employeeId: "C-50318",
    department: "Security",
    employeeType: "Contractor",
    gatePassType: "Yearly",
    requestedOn: "2026-02-11",
    site: "Refinery Gate",
  },
  {
    id: "REQ-1007",
    name: "Reem Al-Qattan",
    employeeId: "S-90012",
    department: "Operations",
    employeeType: "Secondment",
    gatePassType: "Daily",
    requestedOn: "2026-02-11",
    site: "Ahmadi HO",
  },
];

const EMPLOYEE_TYPE_OPTIONS = ["Direct", "Contractor"];
const GATE_PASS_OPTIONS = ["Daily", "Monthly", "Yearly"];

function Pill({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    rose: "bg-rose-50 text-rose-800 ring-rose-200",
    violet: "bg-violet-50 text-violet-800 ring-violet-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        tones[tone] ?? tones.slate
      }`}
    >
      {children}
    </span>
  );
}

function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  className = "",
}) {
  const variants = {
    primary:
      "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-900",
    secondary:
      "bg-white text-slate-900 ring-1 ring-inset ring-slate-200 hover:bg-slate-50 focus:ring-slate-400",
    approve:
      "bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-600",
    deny: "bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-600",
    ghost:
      "bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-400",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        variants[variant] ?? variants.primary
      } ${className}`}
    >
      {children}
    </button>
  );
}

function CheckboxGroup({ title, subtitle, options, selected, onToggle, onClear }) {
  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-inset ring-slate-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-extrabold text-slate-900">{title}</div>
          <div className="text-xs text-slate-600">{subtitle}</div>
        </div>
        <Button variant="ghost" onClick={onClear} className="px-2">
          <RefreshCw className="h-4 w-4" />
          Clear
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {options.map((opt) => {
          const checked = selected.has(opt);
          return (
            <label
              key={opt}
              className={`flex cursor-pointer items-center gap-2 rounded-2xl px-3 py-2 text-sm ring-1 ring-inset transition ${
                checked
                  ? "bg-slate-50 ring-slate-300"
                  : "bg-white ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(opt)}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
              />
              <span className="font-semibold text-slate-800">{opt}</span>
            </label>
          );
        })}
      </div>

      <div className="mt-3 text-xs text-slate-500">
        Tip: select multiple. If you select none, it behaves like <span className="font-semibold">All</span>.
      </div>
    </div>
  );
}

export default function App() {
  const [rows, setRows] = useState(SEED);

  // Multi-select checkbox filters
  const [employeeTypes, setEmployeeTypes] = useState(() => new Set());
  const [gatePassTypes, setGatePassTypes] = useState(() => new Set());

  // Selection state (rows)
  const [selected, setSelected] = useState(() => new Set());

  function toggleInSet(setter, value) {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  function clearSet(setter) {
    setter(() => new Set());
  }

  const filtered = useMemo(() => {
    // If nothing selected in a filter group, treat it as "All".
    const employeeTypeAll = employeeTypes.size === 0;
    const gatePassAll = gatePassTypes.size === 0;

    return rows.filter((r) => {
      const typeOk = employeeTypeAll ? true : employeeTypes.has(r.employeeType);
      const passOk = gatePassAll ? true : gatePassTypes.has(r.gatePassType);
      return typeOk && passOk;
    });
  }, [rows, employeeTypes, gatePassTypes]);

  const selectedCount = selected.size;
  const allVisibleSelected =
    filtered.length > 0 && filtered.every((r) => selected.has(r.id));

  function toggleOne(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        filtered.forEach((r) => next.delete(r.id));
      } else {
        filtered.forEach((r) => next.add(r.id));
      }
      return next;
    });
  }

  function removeIds(ids) {
    const idSet = new Set(ids);
    setRows((prev) => prev.filter((r) => !idSet.has(r.id)));
    setSelected((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  }

  function approveOne(id) {
    removeIds([id]);
  }

  function denyOne(id) {
    removeIds([id]);
  }

  function bulkApprove() {
    removeIds(Array.from(selected));
  }

  function bulkDeny() {
    removeIds(Array.from(selected));
  }

  function clearAllFilters() {
    clearSet(setEmployeeTypes);
    clearSet(setGatePassTypes);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col gap-6"
        >
          {/* Header */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  Gate Pass Requests
                </h1>
                <p className="text-sm text-slate-600">
                  Proof of concept: dynamic checkbox filtering + approve/deny (single or bulk). Approve/Deny removes the request.
                </p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-inset ring-slate-200">
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <CheckboxGroup
                  title="Employee Type"
                  subtitle="Pick any combination"
                  options={EMPLOYEE_TYPE_OPTIONS}
                  selected={employeeTypes}
                  onToggle={(v) => toggleInSet(setEmployeeTypes, v)}
                  onClear={() => clearSet(setEmployeeTypes)}
                />
                <CheckboxGroup
                  title="Gate Pass Type"
                  subtitle="Pick any combination"
                  options={GATE_PASS_OPTIONS}
                  selected={gatePassTypes}
                  onToggle={(v) => toggleInSet(setGatePassTypes, v)}
                  onClear={() => clearSet(setGatePassTypes)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Pill tone="blue">Visible: {filtered.length}</Pill>
                  <Pill tone={selectedCount ? "amber" : "slate"}>
                    Selected: {selectedCount}
                  </Pill>
                  {rows.length === 0 && <Pill tone="emerald">All cleared</Pill>}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={clearAllFilters}>
                    <Filter className="h-4 w-4" />
                    Clear all filters
                  </Button>
                  <Button
                    variant="approve"
                    onClick={bulkApprove}
                    disabled={selectedCount === 0}
                  >
                    <BadgeCheck className="h-4 w-4" />
                    Bulk approve
                  </Button>
                  <Button
                    variant="deny"
                    onClick={bulkDeny}
                    disabled={selectedCount === 0}
                  >
                    <BadgeX className="h-4 w-4" />
                    Bulk deny
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-inset ring-slate-200">
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="text-sm font-bold text-slate-900">Requests</div>
              <div className="text-xs text-slate-600">
                Select rows to bulk approve/deny. Checkbox filters support any combination.
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="w-12 px-5 py-3 text-left text-xs font-bold text-slate-600">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleAllVisible}
                        aria-label="Select all visible"
                        className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
                      />
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-600">
                      Employee
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-600">
                      Employee Type
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-600">
                      Gate Pass Type
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-600">
                      Site
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-600">
                      Requested
                    </th>
                    <th className="px-5 py-3 text-right text-xs font-bold text-slate-600">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {filtered.map((r) => {
                    const isSelected = selected.has(r.id);

                    const typeTone =
                      r.employeeType === "Direct"
                        ? "emerald"
                        : r.employeeType === "Secondment"
                        ? "violet"
                        : "amber";

                    const passTone =
                      r.gatePassType === "Daily"
                        ? "slate"
                        : r.gatePassType === "Monthly"
                        ? "blue"
                        : "rose";

                    return (
                      <tr key={r.id} className={isSelected ? "bg-slate-50" : ""}>
                        <td className="px-5 py-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleOne(r.id)}
                            aria-label={`Select ${r.name}`}
                            className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400"
                          />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-900">
                              {r.name}
                            </span>
                            <span className="text-xs text-slate-600">
                              {r.employeeId} • {r.department} • {r.id}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <Pill tone={typeTone}>{r.employeeType}</Pill>
                        </td>
                        <td className="px-5 py-4">
                          <Pill tone={passTone}>{r.gatePassType}</Pill>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-700">
                          {r.site}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-700">
                          {r.requestedOn}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="approve"
                              onClick={() => approveOne(r.id)}
                              className="px-3"
                            >
                              <Check className="h-4 w-4" />
                              Approve
                            </Button>
                            <Button
                              variant="deny"
                              onClick={() => denyOne(r.id)}
                              className="px-3"
                            >
                              <X className="h-4 w-4" />
                              Deny
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-5 py-10">
                        <div className="flex flex-col items-center gap-2 text-center">
                          <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                            <Filter className="h-5 w-5" />
                          </div>
                          <div className="text-sm font-bold text-slate-900">
                            No requests found
                          </div>
                          <div className="text-xs text-slate-600">
                            Change filters, or you already approved/denied everything.
                          </div>
                          <Button variant="secondary" onClick={clearAllFilters}>
                            Clear all filters
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">POC behavior:</span>
              {" "}Approve/Deny removes requests from the list.
            </div>
          </div>

          <div className="text-xs text-slate-500">
            .
          </div>
        </motion.div>
      </div>
    </div>
  );
}
