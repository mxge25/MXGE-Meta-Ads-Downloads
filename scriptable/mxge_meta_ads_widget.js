// MXGE Meta Ads — Optional iOS Scriptable Widget
// Setup:
// 1. Install "Scriptable" (free on App Store).
// 2. Create a new script, paste this code, and set Keychain / constants below.
// 3. Add a Medium Scriptable widget to your iOS Home Screen.

const API_VERSION = "v21.0";
const ACCESS_TOKEN = Keychain.contains("MXGE_META_TOKEN")
  ? Keychain.get("MXGE_META_TOKEN")
  : "PASTE_ADS_READ_TOKEN_HERE";
const OBJECT_ID = "act_YOUR_AD_ACCOUNT_ID"; // or specific campaign ID
const CURRENCY = "EGP";
const DATE_PRESET = "today"; // today, yesterday, last_7d, last_30d

async function fetchInsights() {
  const fields = "spend,reach,impressions,clicks,cpc,actions,cost_per_action_type,purchase_roas";
  const url = `https://graph.facebook.com/${API_VERSION}/${OBJECT_ID}/insights?fields=${fields}&date_preset=${DATE_PRESET}`;
  const req = new Request(url);
  req.headers = { Authorization: `Bearer ${ACCESS_TOKEN}` };
  return await req.loadJSON();
}

function pickAction(list, keys) {
  if (!Array.isArray(list)) return null;
  for (const k of keys) {
    const found = list.find((item) => item.action_type === k);
    if (found && found.value != null) return Number(found.value);
  }
  return null;
}

function addTile(stack, label, value, colorHex) {
  const box = stack.addStack();
  box.layoutVertically();
  box.backgroundColor = new Color("#121821");
  box.cornerRadius = 10;
  box.setPadding(8, 10, 8, 10);

  const l = box.addText(label);
  l.font = Font.systemFont(11);
  l.textColor = new Color("#94A3B8");

  box.addSpacer(2);
  const v = box.addText(value);
  v.font = Font.boldMonospacedSystemFont(15);
  v.textColor = new Color(colorHex || "#F1F5F9");
}

async function run() {
  const w = new ListWidget();
  w.backgroundColor = new Color("#090D12");
  w.setPadding(12, 14, 12, 14);

  const header = w.addStack();
  header.centerAlignContent();
  const title = header.addText("MXGE Meta Ads");
  title.font = Font.boldSystemFont(14);
  title.textColor = new Color("#F1F5F9");
  header.addSpacer();
  const presetText = header.addText(DATE_PRESET);
  presetText.font = Font.systemFont(11);
  presetText.textColor = new Color("#38BDF8");

  w.addSpacer(8);

  try {
    const res = await fetchInsights();
    const row = Array.isArray(res.data) && res.data.length > 0 ? res.data[0] : null;
    if (!row) {
      const empty = w.addText("لا يوجد نشاط في هذه الفترة");
      empty.textColor = new Color("#FBBF24");
      empty.font = Font.systemFont(12);
    } else {
      const spend = Number(row.spend || 0).toFixed(2);
      const reach = Math.round(Number(row.reach || 0)).toLocaleString();
      const msgs = pickAction(row.actions, [
        "onsite_conversion.messaging_conversation_started_7d",
        "messaging_conversation_started_7d",
        "lead",
      ]);
      const cpa = pickAction(row.cost_per_action_type, [
        "onsite_conversion.messaging_conversation_started_7d",
        "messaging_conversation_started_7d",
        "lead",
      ]);

      const r1 = w.addStack();
      r1.spacing = 8;
      addTile(r1, "المصروف", `${spend} ${CURRENCY}`);
      addTile(r1, "الوصول", `${reach}`);
      w.addSpacer(8);

      const r2 = w.addStack();
      r2.spacing = 8;
      addTile(r2, "النتائج", msgs != null ? `${msgs}` : "—", "#34D399");
      addTile(r2, "التكلفة", cpa != null ? `${cpa.toFixed(2)} ${CURRENCY}` : "—");
    }
  } catch (err) {
    const e = w.addText("تعذر جلب بيانات ميتا");
    e.textColor = new Color("#FB7185");
    e.font = Font.systemFont(12);
  }

  w.addSpacer();
  const df = new DateFormatter();
  df.dateFormat = "HH:mm";
  const footer = w.addText(`آخر تحديث: ${df.string(new Date())}`);
  footer.font = Font.systemFont(10);
  footer.textColor = new Color("#94A3B8");

  Script.setWidget(w);
  Script.complete();
}

await run();
