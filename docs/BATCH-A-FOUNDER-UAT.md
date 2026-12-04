# Batch A Founder check (phone)

**Result:** Founder UAT passed in full on 2026-12-04 (“全部通過”) at https://japan-tax-free-tracker-staging.pages.dev/. Production release of v7, excluding `staging/` tools, was then approved. Pull request #1 stays open because it still contains `staging/`.  
**Data:** made-up shops only. Do not type real purchases and do not import a backup of real purchases.

## Use the HTTPS staging site

Do **not** open https://kevinmhc.github.io/japan-tax-free-tracker/.  
That is the live site. The phone already keeps the real records there.

Founder acceptance uses the Cloudflare Pages staging site, a different address ending in `.pages.dev`. Its saved list is not the live site’s list.

**Staging URL:** https://japan-tax-free-tracker-staging.pages.dev/

Same deployment, immutable address: https://47a1e3c4.japan-tax-free-tracker-staging.pages.dev/

Git is not connected to that project, so there is no automatic branch preview. This Direct Upload is the Founder check.

Open that URL in Safari. You should see a dark banner: **STAGING · synthetic data only · not the live site**. If that banner is missing, stop. You are not on the staging site.

The banner has three buttons. They replace only this staging list. No Terminal and no Safari console.

A LAN `http://192.168…` preview is for developers. It is not this acceptance path. Plain HTTP on a LAN address can block the iPhone camera.

## 1. Add, edit, export

1. On the banner, tap **Empty list / 清空清單**. The page reloads with no purchases.
2. Tap **+**. Shop `UAT Shop`, date `2026-11-01`, amount `11000`, tax `1000`, operator **J-TaxRefund**. Save.
3. The card shows **UAT Shop**. Tap **Edit**, set the note to `uat edit`, save. The card shows that note.
4. Open **Settings** (gear) and tap **Export JSON**. A file downloads. You do not need to move it to another phone.

## 2. Restore warning

1. On the banner, tap **Restore-warning sample / 恢復警告樣本**. The page reloads.
2. A dialog opens. Read the paragraph under the title. It must say that restoring replaces the list, so changes made after that save will be missing. In Chinese the same point uses **先改**.
3. Tap **Restore last successful save** / **恢復上次成功儲存**. The list becomes **Older Shop** only. **UAT Shop** is gone, because it was not in that older copy. That is the warning.

## 3. Incomplete deletion

1. On the banner, tap **Incomplete-deletion sample / 未完成刪除樣本**. The page reloads.
2. A banner says deletion is not complete (Chinese: **刪除尚未完成**). The list shows **Kept Shop**. It must **not** show **Quarantine Shop**.
3. There is no “Restore last successful save” dialog. The leftover copy is not offered.
4. Reload the page. The same banner is still there. **Quarantine Shop** is still absent.
5. Tap **Try the deletion again** / **再試完成刪除**. The incomplete-deletion banner goes away. **Kept Shop** remains. **Quarantine Shop** does not appear.
6. Reload once more. The incomplete-deletion banner stays gone. The staging banner at the top stays; that only marks the preview.

## 4. iPhone camera and Home Screen

Still on the `.pages.dev` address.

**Camera.** On a computer, open https://japan-tax-free-tracker-staging.pages.dev/jtr-qr.png (the same synthetic code as `tests/fixtures/jtr-qr.png`). Point the iPhone at that screen. In the staging page, tap **+**, then **Scan receipt QR**, then the camera. The code is `https://j-taxrefund.com/refund/abc` and should select **J-TaxRefund**. If the camera is refused, write down the message and stop. Do not switch to the live site.

**Home Screen.** In Safari, Share → **Add to Home Screen**, then open that icon. Check portrait and landscape: the gear, the first line of content, and the tab bar stay clear of the status area and the home indicator. Safe-area CSS was not changed in this batch. JTF-5 already passed on the production Home Screen app. This check is only for the staging icon. If iOS will not install the page, note that and stop.

## When you are done

Close the staging tab. You can remove the staging Home Screen icon if you added one. Leave the production icon as it is. Do not merge pull request #1.
