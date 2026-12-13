"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LocationField } from "@/components/LocationField";
import { StepNav, Steps } from "@/components/Steps";
import { ErrorBox, Field, Input, Textarea } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDay, ksh, PRICE_UNIT_LABEL } from "@/lib/catalog";
import type { Booking, Business, UserLocation } from "@/lib/types";

type Slot = { time: string; available: number };

const STEPS = ["Services", "Date & time", "Address", "Review & pay"];

/** Next 14 days in Kenya time as YYYY-MM-DD. */
function nextDays(n = 14) {
  const today = new Date(Date.now() + 3 * 3_600_000);
  return Array.from({ length: n }, (_, i) => new Date(today.getTime() + i * 86_400_000).toISOString().slice(0, 10));
}

const hoursText = (minutes: number) => (minutes >= 60 ? `${Math.round(minutes / 6) / 10} h` : `${minutes} min`);

/** Booking in four steps: services → date and time → address → review, then pay on the booking page. */
export function BookingFlow({ business }: { business: Business }) {
  const { user, token } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const offerings = business.offerings.filter((o) => o.active);
  const preselect = offerings.find((o) => o.id === params.get("s")) ?? (offerings.length === 1 ? offerings[0] : undefined);

  const [step, setStep] = useState(0);
  const [qty, setQty] = useState<Record<string, number>>(() => (preselect ? { [preselect.id]: preselect.minQuantity } : {}));
  const days = useMemo(() => nextDays(), []);
  const closed = new Set(business.availability?.blockedDates ?? []);
  const openDays = new Set((business.availability?.weekly ?? []).map((w) => w.day));
  const isOpen = (d: string) => !closed.has(d) && (openDays.size === 0 || openDays.has(new Date(`${d}T12:00:00Z`).getUTCDay()));
  const [date, setDate] = useState(() => days.find(isOpen) ?? days[0]);
  const [slots, setSlots] = useState<{ date: string; list: Slot[] } | null>(null);
  const [slot, setSlot] = useState("");
  const [picked, setPicked] = useState<UserLocation | null>(null);
  const location = picked ?? user?.location ?? { city: "" };
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ slots: Slot[] }>(`/businesses/${business.slug}/slots?date=${date}`)
      .then(({ slots }) => setSlots({ date, list: slots }))
      .catch(() => setSlots({ date, list: [] }));
  }, [business.slug, date]);

  const items = offerings.filter((o) => (qty[o.id] ?? 0) > 0).map((o) => ({ offering: o, quantity: qty[o.id] }));
  const total = items.reduce((a, i) => a + i.offering.price * i.quantity, 0);
  const duration = items.reduce((a, i) => a + (i.offering.unit === "JOB" || i.offering.unit === "VISIT" ? i.offering.durationMinutes : 0), 0);
  const loadingSlots = !slots || slots.date !== date;
  const free = slots?.list.filter((s) => s.available > 0) ?? [];
  const chosenSlot = free.some((s) => s.time === slot) ? slot : "";
  const fullAddress = (address || location.address || "").trim();

  const problems = [
    items.length === 0 ? "Choose at least one service." : "",
    !chosenSlot ? "Pick a time." : "",
    !location.city && !fullAddress ? "Tell us where the job is." : fullAddress.length < 5 ? "Add your house, street or landmark so they can find you." : "",
    "",
  ];

  const go = (i: number) => {
    setError("");
    setStep(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const next = () => (problems[step] ? setError(problems[step]) : go(step + 1));

  const toggle = (id: string, min: number) => setQty((q) => ({ ...q, [id]: q[id] ? 0 : min }));
  const setQ = (id: string, min: number, v: number) => setQty((q) => ({ ...q, [id]: Math.max(min, v || min) }));

  const book = async () => {
    setBusy(true);
    setError("");
    try {
      const { booking } = await api<{ booking: Booking }>("/bookings", {
        method: "POST",
        token,
        body: {
          businessId: business.id,
          items: items.map((i) => ({ offeringId: i.offering.id, quantity: i.quantity })),
          date,
          slot: chosenSlot,
          address: fullAddress || location.city,
          city: location.city,
          lat: location.lat,
          lng: location.lng,
          notes,
        },
      });
      router.push(`/account/bookings/${booking.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const here = `/b/${business.slug}/book${items[0] ? `?s=${items[0].offering.id}` : ""}`;

  return (
    // minmax(0, …) columns stop the scrolling row of dates from stretching the page wider than a phone screen.
    <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Steps steps={STEPS} current={step} onGo={go} />
        </div>

        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {step === 0 && (
            <>
              <Heading title="What do you need?" text="Pick one or more services. Prices are fixed by the vendor." />
              <div className="space-y-2">
                {offerings.map((o) => {
                  const on = (qty[o.id] ?? 0) > 0;
                  const counted = o.unit !== "JOB" && o.unit !== "VISIT";
                  return (
                    <div key={o.id} className={`rounded-lg border p-4 transition ${on ? "border-navy-500 bg-navy-50 ring-1 ring-navy-500" : "border-slate-200 hover:border-navy-200"}`}>
                      <label className="flex cursor-pointer items-start gap-3">
                        <input type="checkbox" checked={on} onChange={() => toggle(o.id, o.minQuantity)} className="mt-1 size-4 accent-navy-700" />
                        <span className="flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-medium text-slate-900">{o.name}</span>
                            <span className="font-semibold text-navy-900">
                              {ksh(o.price)} <span className="text-xs font-normal text-slate-500">{PRICE_UNIT_LABEL[o.unit].per}</span>
                            </span>
                          </span>
                          {o.description && <span className="mt-0.5 block text-sm text-slate-600">{o.description}</span>}
                          <span className="mt-1 block text-xs text-slate-500">
                            {[o.minQuantity > 1 ? `Minimum ${o.minQuantity} ${PRICE_UNIT_LABEL[o.unit].plural}` : "", !counted && o.durationMinutes ? `About ${hoursText(o.durationMinutes)}` : ""]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </span>
                      </label>
                      {on && counted && (
                        <div className="mt-3 flex items-center gap-2 pl-7 text-sm text-slate-700">
                          How many {PRICE_UNIT_LABEL[o.unit].plural}?
                          <button type="button" onClick={() => setQ(o.id, o.minQuantity, qty[o.id] - 1)} className="size-8 rounded-lg border border-slate-300 hover:bg-white" aria-label="Fewer">
                            −
                          </button>
                          <input
                            type="number"
                            min={o.minQuantity}
                            value={qty[o.id]}
                            onChange={(e) => setQ(o.id, o.minQuantity, Number(e.target.value))}
                            className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-center"
                          />
                          <button type="button" onClick={() => setQ(o.id, o.minQuantity, qty[o.id] + 1)} className="size-8 rounded-lg border border-slate-300 hover:bg-white" aria-label="More">
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <Heading title="When should they come?" text="Only times the vendor is free are shown." />
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {days.map((d) => {
                  const open = isOpen(d);
                  const [wd, day, mon] = fmtDay(d).replace(",", "").split(" ");
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={!open}
                      onClick={() => setDate(d)}
                      className={`w-16 shrink-0 rounded-lg border py-2 text-center text-xs disabled:opacity-40 ${date === d ? "border-navy-700 bg-navy-800 text-white" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                    >
                      <span className="block">{wd}</span>
                      <span className="block text-lg font-semibold">{day}</span>
                      <span className="block">{mon}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-sm font-medium text-slate-800">{fmtDay(date)}</p>
              {loadingSlots ? (
                <p className="text-sm text-slate-500">Checking availability…</p>
              ) : free.length === 0 ? (
                <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No free times this day. Try another date.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {free.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      onClick={() => setSlot(s.time)}
                      className={`rounded-lg border py-2.5 text-sm font-medium ${chosenSlot === s.time ? "border-navy-700 bg-navy-800 text-white" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
              {duration > 0 && <p className="text-xs text-slate-500">The job takes about {hoursText(duration)}.</p>}
            </>
          )}

          {step === 2 && (
            <>
              <Heading title="Where is the job?" text="Your exact address is only shared with the vendor after you pay." />
              <div>
                <span className="mb-1 block text-sm font-medium text-slate-800">Area</span>
                <LocationField value={location} onChange={setPicked} />
              </div>
              <Field label="House / apartment, street, landmark">
                <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. Apt 4B, Riverside Court, off Riverside Drive" />
              </Field>
              <Field label="Notes for the vendor (optional)">
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pets, parking, gate code, what needs extra attention…" />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <Heading title="Check and confirm" text="You pay on the next screen by M-Pesa or card." />
              <dl className="divide-y divide-slate-100 text-sm">
                <Row label="Services" onEdit={() => go(0)}>
                  {items.map((i) => (
                    <span key={i.offering.id} className="block">
                      {i.offering.name}
                      {i.quantity > 1 ? ` × ${i.quantity} ${PRICE_UNIT_LABEL[i.offering.unit].plural}` : ""}
                    </span>
                  ))}
                </Row>
                <Row label="When" onEdit={() => go(1)}>
                  {fmtDay(date)} at {chosenSlot}
                </Row>
                <Row label="Where" onEdit={() => go(2)}>
                  {[fullAddress, location.city].filter(Boolean).join(", ")}
                  {notes && <span className="block text-slate-500">Note: {notes}</span>}
                </Row>
              </dl>
              <p className="rounded-lg bg-sun-100/60 p-3 text-xs text-slate-700">
                🔒 Your money is held safely and released to {business.name} only after you confirm the job is done. Free cancellation up to 24 h before; the vendor&apos;s phone number is shared once you pay.
              </p>
            </>
          )}

          <ErrorBox message={error} />
          {step < 3 ? (
            <StepNav onBack={step > 0 ? () => go(step - 1) : undefined} onNext={next} />
          ) : user?.role === "ADMIN" ? (
            <p className="text-sm text-slate-500">Admins can&apos;t make bookings.</p>
          ) : user ? (
            <StepNav onBack={() => go(2)} onNext={book} busy={busy} nextLabel={busy ? "Booking…" : `Book and pay ${ksh(total)}`} />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" onClick={() => go(2)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                ← Back
              </button>
              <Link href={`/login?next=${encodeURIComponent(here)}`} className="rounded-lg bg-sun-400 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-sun-500">
                Log in to book
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* Running summary */}
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-medium text-navy-900">Your booking</h2>
          {items.length === 0 ? (
            <p className="text-sm text-slate-500">No services chosen yet.</p>
          ) : (
            <dl className="space-y-1 text-sm">
              {items.map((i) => (
                <div key={i.offering.id} className="flex justify-between gap-3">
                  <dt className="text-slate-600">
                    {i.offering.name}
                    {i.quantity > 1 ? ` × ${i.quantity}` : ""}
                  </dt>
                  <dd>{ksh(i.offering.price * i.quantity)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-3 border-t border-slate-100 pt-2 text-base font-semibold text-navy-900">
                <dt>Total</dt>
                <dd>{ksh(total)}</dd>
              </div>
            </dl>
          )}
          {chosenSlot && step >= 1 && (
            <p className="text-sm text-slate-600">
              📅 {fmtDay(date)} at {chosenSlot}
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h2 className="text-lg font-medium text-navy-900">{title}</h2>
      <p className="text-sm text-slate-600">{text}</p>
    </div>
  );
}

function Row({ label, onEdit, children }: { label: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
        <dd className="mt-0.5 text-slate-900">{children}</dd>
      </div>
      <button type="button" onClick={onEdit} className="text-sm font-medium text-navy-700 hover:underline">
        Change
      </button>
    </div>
  );
}
