# Batch A Founder check (phone)

**Branch:** `cursor/batch-a-jtf10-jtf11-0a9b` (pull request #1). Do not merge it.  
**Data:** synthetic shops only. Do not type real purchases, and do not open a backup of real purchases.

## Do not use the live site

Do **not** open https://kevinmhc.github.io/japan-tax-free-tracker/.  
That address is production. The phone already keeps the real records there. This check must use a different address.

There is no approved HTTPS staging site. Until there is one, the only safe preview is a page served on your own Wi-Fi.

1. On a computer, check out `cursor/batch-a-jtf10-jtf11-0a9b`.
2. In that folder run:

   ```bash
   python3 -m http.server 8765 --bind 0.0.0.0
   ```

3. Find the computer’s Wi-Fi address (`ipconfig getifaddr en0` on a Mac, or `hostname -I` on Linux).
4. On the iPhone, join the **same Wi-Fi** and open `http://<that-address>:8765/`.  
   Example: `http://192.168.1.20:8765/`.
5. If iOS asks to allow local network access, allow it.

Stop the server when you finish. Nothing here uploads to GitHub Pages.

**Camera and plain HTTP.** This preview is `http://` on a LAN address, not HTTPS. iPhone Safari often **blocks the camera** on that kind of address. If the camera button does nothing or says the camera is unavailable, write that down and stop. Do not switch to the live site to make the camera work. The photo QR check has already passed on desktop Chromium with the file `tests/fixtures/jtr-qr.png`.

**Home Screen.** iOS may also refuse to add an `http://` page to the Home Screen. If it refuses, write that down. Do not use the live site instead. Safe-area padding was already checked on the production Home Screen app (JTF-5) and was not changed in this batch. The standalone check below is only for this preview, and only if the phone will install it.

## 1. Add, edit, export

Use a made-up shop, for example **UAT Shop**.

1. Tap **+**. Shop `UAT Shop`, date `2026-11-01`, amount `11000`, tax `1000`, operator **J-TaxRefund**. Save.
2. The card shows **UAT Shop**. Tap **Edit**, change the note to `uat edit`, save. The card shows that note.
3. Open **Settings** (gear) and tap **Export JSON**. A file downloads. You do not need to open it on another device.
4. Leave **UAT Shop** on the list for the next checks.

## 2. Restore warning

Restoring “last successful save” is only offered when the main list cannot be read. You will plant a broken main list and one older synthetic copy. Do this in the **preview** page only.

On a Mac, with the iPhone connected by cable: Safari on the Mac → **Develop** → your iPhone → the preview page → **Console**. Paste this, then press Return. Then reload the preview page.

```javascript
localStorage.setItem("japan-tax-free-purchases-v1-last-good", JSON.stringify({
  version: 2,
  purchases: [{
    id: "older",
    shop: "Older Shop",
    date: "2026-11-01",
    amount: 11000,
    tax: 1000,
    operator: "J-TaxRefund",
    operatorOther: "",
    registered: false,
    operatorDeadline: "",
    status: "not_registered",
    notes: "synthetic older copy",
    trip: "",
    scannedUrl: "",
    refundMethod: "card",
    feePercent: ""
  }],
  departureDate: "",
  airport: "",
  checks: {},
  groupBy: "date"
}));
localStorage.setItem("japan-tax-free-purchases-v1", "{not-a-list");
```

1. Reload `http://<lan-address>:8765/`.
2. A dialog opens. Read the paragraph under the title. It must say that restoring replaces the list on this device, so changes made after that save will be missing. In Chinese the same point uses **先改**.
3. You may tap **Restore last successful save** / **恢復上次成功儲存**. The list should become **Older Shop** only. **UAT Shop** is gone, because it was not in that older copy. That is the warning.
4. There is no button in the app for this setup. Do not add one.

If you have no Mac for the inspector, skip this section and the next one and say they were not run. Do not plant these keys on the live site.

## 3. Incomplete deletion

This cannot be caused from the normal screens. Plant it the same way (preview page console only):

```javascript
localStorage.setItem("japan-tax-free-purchases-v1-cleanup-pending", JSON.stringify({
  version: 2,
  primaryCleared: true,
  quarantine: ["last-good", "corrupt"]
}));
localStorage.setItem("japan-tax-free-purchases-v1-last-good", JSON.stringify({
  version: 2,
  purchases: [{
    id: "q-shop",
    shop: "Quarantine Shop",
    date: "2026-11-01",
    amount: 11000,
    tax: 1000,
    operator: "J-TaxRefund",
    operatorOther: "",
    registered: false,
    operatorDeadline: "",
    status: "not_registered",
    notes: "synthetic leftover",
    trip: "",
    scannedUrl: "",
    refundMethod: "card",
    feePercent: ""
  }],
  departureDate: "",
  airport: "",
  checks: {},
  groupBy: "date"
}));
localStorage.setItem("japan-tax-free-purchases-v1-corrupt", "{not-json-synthetic");
localStorage.setItem("japan-tax-free-purchases-v1", JSON.stringify({
  version: 2,
  purchases: [{
    id: "kept",
    shop: "Kept Shop",
    date: "2026-11-02",
    amount: 11000,
    tax: 1000,
    operator: "J-TaxRefund",
    operatorOther: "",
    registered: false,
    operatorDeadline: "",
    status: "not_registered",
    notes: "synthetic",
    trip: "",
    scannedUrl: "",
    refundMethod: "card",
    feePercent: ""
  }],
  departureDate: "",
  airport: "",
  checks: {},
  groupBy: "date"
}));
```

1. Reload the preview.
2. A banner says deletion is not complete (Chinese: **刪除尚未完成**). The list shows **Kept Shop**. It must **not** show **Quarantine Shop**.
3. There is no “Restore last successful save” dialog. That leftover copy is not offered.
4. Reload again. The same banner is still there. **Quarantine Shop** is still absent.
5. Tap **Try the deletion again** / **再試完成刪除**. The banner goes away. **Kept Shop** remains. **Quarantine Shop** does not appear.
6. Reload once more. The banner stays gone.

## 4. iPhone 18 Pro camera and Home Screen

Still on the preview address, not the live site.

**Camera.** Open `tests/fixtures/jtr-qr.png` on the computer screen (or print it). In the preview, tap **+**, then **Scan receipt QR**, then the camera. The code is only `https://j-taxrefund.com/refund/abc` and should select **J-TaxRefund**. If Safari blocks the camera because the page is `http://` on a LAN address, stop and note “camera blocked on the HTTP preview”. Do not retry on the live site.

**Home Screen standalone.** In Safari, Share → **Add to Home Screen**, then open that icon. Check in portrait and landscape: the gear, the first line of content, and the tab bar are clear of the status area and the home indicator. If iOS will not install an `http://` page, note that and stop. Safe-area CSS was not changed in this batch; JTF-5 already passed on the production Home Screen app.

## When you are done

Close the preview tab. You can remove the Home Screen icon for the LAN address if you added one. Leave the production icon as it is. Do not merge pull request #1.
