"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  previewDeliveryFee,
  searchDeliveryAddress,
} from "@/lib/order-actions";

type Suggestion = { label: string; coords: [number, number] };

// shared by both checkout pages. Typing shows real-place suggestions
// (autocomplete) instead of free text, so the delivery fee is computed
// from an exact location rather than a guess — picking one (or clicking
// "Check Fee" as a fallback) shows the fee before the order can be
// confirmed (ayon sa hiling: makita muna ang fee)
export default function CheckoutFormFields({
  itemsTotal,
  children,
  isSubmitting,
}: {
  itemsTotal: number;
  children?: React.ReactNode;
  isSubmitting?: boolean;
}) {
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [selectedCoords, setSelectedCoords] = useState<[number, number] | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [deliveryFee, setDeliveryFee] = useState<number | null>(null);
  const [checkedAddress, setCheckedAddress] = useState<string | null>(null);
  const [feeError, setFeeError] = useState<string | null>(null);
  const [isChecking, startChecking] = useTransition();
  const [isSearching, startSearching] = useTransition();

  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // kapag binago ang address pagkatapos ma-check, bitin na ulit ang fee —
  // kailangang i-check ulit bago magpatuloy
  const feeIsStale = checkedAddress !== null && checkedAddress !== deliveryAddress;

  function handleAddressChange(value: string) {
    setDeliveryAddress(value);
    setSelectedCoords(null);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    searchTimeout.current = setTimeout(() => {
      startSearching(async () => {
        const results = await searchDeliveryAddress(value);
        setSuggestions(results);
        setShowSuggestions(true);
      });
    }, 350);
  }

  function handleSelectSuggestion(suggestion: Suggestion) {
    setDeliveryAddress(suggestion.label);
    setSelectedCoords(suggestion.coords);
    setShowSuggestions(false);
    setFeeError(null);

    startChecking(async () => {
      const fee = await previewDeliveryFee(suggestion.label, suggestion.coords);
      setCheckedAddress(suggestion.label);
      if (fee === null) {
        setDeliveryFee(null);
        setFeeError(
          "Couldn't calculate a delivery fee for this address — double-check it, or we'll confirm it with you after ordering.",
        );
      } else {
        setDeliveryFee(fee);
      }
    });
  }

  // fallback para sa addresses na hindi pinili sa dropdown — nagta-type
  // lang nang diretso at pinindot ang button
  function handleCheckFee() {
    const address = deliveryAddress.trim();
    if (!address) return;

    setFeeError(null);
    startChecking(async () => {
      const fee = await previewDeliveryFee(address, selectedCoords ?? undefined);
      setCheckedAddress(address);
      if (fee === null) {
        setDeliveryFee(null);
        setFeeError(
          "Couldn't calculate a delivery fee for this address — double-check it, or we'll confirm it with you after ordering.",
        );
      } else {
        setDeliveryFee(fee);
      }
    });
  }

  useEffect(() => {
    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, []);

  const showFee = deliveryFee !== null && !feeIsStale;
  const total = itemsTotal + (showFee ? deliveryFee : 0);
  const readyToConfirm = checkedAddress !== null && !feeIsStale;

  return (
    <>
      <div className="relative">
        <label
          htmlFor="deliveryAddress"
          className="block text-sm font-medium text-zinc-700"
        >
          Delivery Address
        </label>
        <div className="mt-1 flex gap-2">
          <div className="relative w-full">
            <input
              type="text"
              name="deliveryAddress"
              id="deliveryAddress"
              placeholder="e.g. 123 Roxas Blvd, Pasay City"
              required
              autoComplete="off"
              value={deliveryAddress}
              onChange={(e) => handleAddressChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-amber-700 focus:outline-none"
            />
            {showSuggestions && (
              <ul className="absolute z-10 mt-1 w-full rounded-lg border border-zinc-200 bg-white shadow-lg">
                {isSearching && (
                  <li className="px-3 py-2 text-sm text-zinc-400">Searching…</li>
                )}
                {!isSearching &&
                  suggestions.map((s, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onMouseDown={() => handleSelectSuggestion(s)}
                        className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-amber-50"
                      >
                        {s.label}
                      </button>
                    </li>
                  ))}
                {!isSearching && suggestions.length === 0 && (
                  <li className="px-3 py-2 text-sm text-zinc-400">
                    No matches — you can still "Check Fee" below.
                  </li>
                )}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={handleCheckFee}
            disabled={!deliveryAddress.trim() || isChecking}
            className="shrink-0 rounded-lg border border-amber-700 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:opacity-50"
          >
            {isChecking ? "Checking…" : "Check Fee"}
          </button>
        </div>

        {feeError && <p className="mt-2 text-sm text-red-600">{feeError}</p>}
        {showFee && (
          <p className="mt-2 text-sm text-zinc-600">
            Delivery fee: <span className="font-medium text-zinc-900">₱{deliveryFee.toFixed(2)}</span>
          </p>
        )}
        {feeIsStale && (
          <p className="mt-2 text-sm text-amber-700">
            Address changed — check the fee again before confirming.
          </p>
        )}
      </div>

      {selectedCoords && (
        <>
          <input type="hidden" name="deliveryLat" value={selectedCoords[1]} />
          <input type="hidden" name="deliveryLon" value={selectedCoords[0]} />
        </>
      )}

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4 text-sm">
        <span className="text-zinc-600">Total</span>
        <span className="font-semibold text-zinc-900">₱{total.toFixed(2)}</span>
      </div>

      {children}

      <button
        type="submit"
        disabled={!readyToConfirm || isSubmitting}
        className="mt-2 rounded-full bg-amber-700 px-8 py-3 text-base font-medium text-white hover:bg-amber-800 disabled:opacity-50"
      >
        {isSubmitting ? "Placing Order…" : "Confirm Order"}
      </button>
      {!readyToConfirm && (
        <p className="-mt-2 text-center text-xs text-zinc-500">
          Check the delivery fee first to confirm your order.
        </p>
      )}
    </>
  );
}
