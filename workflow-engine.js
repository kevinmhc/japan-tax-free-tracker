/* Pure registration decisions. No DOM, storage, external requests or implicit writes.
 * Dates are civil YYYY-MM-DD strings. The caller supplies today's date in Japan.
 * The UI translates action keys and uses the operator guide for destinations. */
(function (root) {
  "use strict";
  const profilesKey = "jtf:operator-profiles";
  const eventsKey = "jtf:passport-events";
  const ids = new Map([
    ["J-TaxRefund", "j-taxrefund"], ["Don Quijote/PPIH","j-taxrefund"], ["JPrefund", "jprefund"], ["JapanRefund", "japanrefund"],
    ["Ocean", "ocean"], ["PIE VAT", "pie-vat"], ["Global Blue", "global-blue"],
    ["GTF-Planet", "gtf-planet"], ["WAmazing", "wamazing"], ["SAMURAI TAX", "samurai-tax"]
  ]);
  const renewal = {
    "j-taxrefund": "create_new_account",
    jprefund: "update_in_account",
    ocean: "contact_support_no_duplicate"
  };
  const record = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
  function day(value) {
    if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d$/.test(value)) return null;
    const d = new Date(value + "T00:00:00Z");
    return Number.isFinite(+d) && d.toISOString().startsWith(value) ? value : null;
  }
  function add(date, days, months = 0) {
    if (!day(date)) return null;
    const d = new Date(date + "T00:00:00Z");
    if (months) {
      const n = d.getUTCDate();
      d.setUTCMonth(d.getUTCMonth() + months + 1, 0);
      d.setUTCDate(Math.min(n, d.getUTCDate()));
    }
    d.setUTCDate(d.getUTCDate() + days);
    return day(d.toISOString().slice(0,10));
  }

  // Explicit allowlist. Never retain free-form passport, payment or login data.
  function setProfile(checks, id, values) {
    if (![...ids.values()].includes(id)) throw new TypeError("Unknown provider");
    const profiles = record(checks[profilesKey]);
    const p = {...record(profiles[id]), ...values};
    const clean = {
      accountStatus: ["ready","not_set_up"].includes(p.accountStatus) ? p.accountStatus : "unknown",
      passportVerified: typeof p.passportVerified === "boolean" ? p.passportVerified : null,
      refundDestinationReady: typeof p.refundDestinationReady === "boolean" ? p.refundDestinationReady : null,
      lastProviderLoginAt: day(p.lastProviderLoginAt),
      lastTrackerConfirmedAt: day(p.lastTrackerConfirmedAt),
      passportActionNeeded: renewal[id] && p.passportActionNeeded === renewal[id] ? renewal[id] : null
    };
    return {...checks, [profilesKey]: {...profiles, [id]: clean}};
  }

  function renewPassport(checks, date) {
    if (!day(date)) throw new RangeError("Invalid renewal date");
    if (date <= (day(checks[eventsKey]?.lastRenewedAt) || "")) return checks;
    let next = {...checks, [eventsKey]: {lastRenewedAt: date}};
    for (const [id, action] of Object.entries(renewal)) {
      if (checks[profilesKey]?.[id]?.accountStatus === "ready")
        next = setProfile(next, id, {passportActionNeeded: action});
    }
    return next;
  }

  // Existing local choices win on merge. A later renewal from either backup
  // is an event, not evidence that a previous provider account still works.
  function mergeSetup(local, incoming) {
    const incomingDate = day(incoming?.[eventsKey]?.lastRenewedAt);
    const localDate = day(local[eventsKey]?.lastRenewedAt);
    const date = incomingDate && incomingDate > (localDate || "") ? incomingDate : localDate;
    let next = date && date !== localDate ? {...local, [eventsKey]: {lastRenewedAt:date}} : local;
    const profiles = record(incoming?.[profilesKey]);
    for (const id of ids.values()) {
      const existing = local[profilesKey]?.[id];
      if (!existing && profiles[id]) next = setProfile(next, id, profiles[id]);
      const profile = next[profilesKey]?.[id];
      const sourceDate = existing ? localDate : incomingDate;
      if (renewal[id] && profile?.accountStatus === "ready" && date && date !== sourceDate &&
          (day(profile.lastTrackerConfirmedAt) || "") < date)
        next = setProfile(next, id, {passportActionNeeded:renewal[id]});
    }
    return next;
  }

  function nextActionFor(p, meta, profiles, events, today) {
    if (!day(today)) throw new RangeError("Expected a calendar date in Japan");
    const id = ids.get(p.operator);
    const profile = record(profiles?.[id]);
    const m = record(meta);
    const w = record(m.v2Workflow);
    const workflow = w.operator && w.operator !== p.operator ? {} : w;
    const cleared = p.status === "customs_done";
    const registered = p.registrationStatus === "registered" ||
      (!p.registrationStatus && (p.registered === true || p.status === "registered"));
    const legacy = p.status === "registered" || cleared;
    const linkState = ["confirmed","not_found","unverified"].includes(workflow.linkState)
      ? workflow.linkState : legacy ? "legacy_marked_registered" : "unverified";
    const done = workflow.txRegState === "completed" || (!workflow.txRegState && registered && !m.pending);
    const actual = Number.isSafeInteger(m.actual) && m.actual >= 0 ? m.actual : null;
    const action = (kind, due = null) => ({kind, due, linkState});
    if (p.status === "refund_received")
      return {...action(actual === null ? "record_amount" : "complete"), actual};
    if (m.failed === true) return action("resolve_failed_refund");
    if (!id) return action("check_receipt");
    const date = day(p.date);
    const due = day(p.operatorDeadline);
    const approved = day(workflow.customsDoneAt);
    const anchor = approved && approved <= today && date && date <= approved ? approved : null;
    const after = cleared ? "track_refund" : "complete_customs";
    const finish = () => action(after, cleared ? null : add(date, 90));

    // A customs flag is not a timestamp. Never count from today or a planned flight.
    if (cleared && (id === "ocean" || id === "pie-vat")) {
      const submitted = day(workflow.withdrawnAt);
      if (workflow.withdrawalState === "submitted" || workflow.withdrawalState === "completed" ||
          (submitted && submitted <= today && submitted >= (anchor || date)))
        return action("track_refund");
      return action("request_withdrawal", id === "ocean" ? add(anchor,180) : add(anchor,0,18));
    }
    const change = day(events?.lastRenewedAt);
    if (!cleared && change && change <= today && date && date >= change &&
        renewal[id] && profile.passportActionNeeded === renewal[id])
      return action(renewal[id]);
    if (linkState === "not_found") return action("find_purchase", due);
    const ready = profile.accountStatus === "ready" &&
      profile.passportVerified !== false && profile.refundDestinationReady !== false;
    switch (id) {
      case "j-taxrefund":
      case "ocean": {
        if (!ready && !done && linkState !== "confirmed") return action("check_setup", due || (id === "j-taxrefund" ? add(date,180) : null));
        if (id === "j-taxrefund" && ready) {
          const recent = [profile.lastProviderLoginAt,profile.lastTrackerConfirmedAt]
            .some(d => day(d) && d <= today && add(d,0,18) > today);
          if (!recent && linkState !== "confirmed") return action("check_account_activity");
        }
        if (linkState !== "confirmed") return action("check_purchase_link");
        if (id === "j-taxrefund" && p.refundMethod === "cash") return action("check_cash_collection");
        return finish();
      }
      case "jprefund":
        if (!done) return action("check_or_add_purchase", due || add(date,200));
        return p.refundMethod === "cash" ? action("check_cash_collection") : finish();
      case "japanrefund":
        return done ? finish() : action("choose_receipt_method", due);
      case "pie-vat":
        if (done) return finish();
        return action(date && date < today ? "check_missed_submission" : "submit_in_store", date);
      case "global-blue":
        return done ? finish() : action("check_store_method", due || add(anchor,0,3));
      case "gtf-planet":
        // The first GREEN result can differ from the current receipt's event.
        return done ? finish() : action("check_refund_application", due);
      case "wamazing":
        return action("check_order");
      case "samurai-tax":
        return action("check_wallet");
      default:
        return action("check_receipt");
    }
  }

  function forPurchase(p, checks, today) {
    return nextActionFor(p, checks["jtf:receipt:" + p.id], checks[profilesKey], checks[eventsKey], today);
  }
  const api = {providerId:name=>ids.get(name), setProfile, renewPassport, mergeSetup, nextActionFor, forPurchase};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.JTFWorkflow = api;
})(globalThis);
