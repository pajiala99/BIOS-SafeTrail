import { HeartHandshake, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, isNetworkError } from "../lib/api";
import { ago, hm } from "../lib/format";
import { useT, type Key } from "../lib/i18n";
import { LangSwitch } from "./Welcome";

type Fam = { first_name: string; route_name: string; status: string; last_check_in_ago_s: number | null; acknowledged_at: number | null };
const STATUS: Record<string, string> = {
  not_started: "bg-black/5 text-muted",
  on_trip: "bg-info/10 text-info",
  help_requested: "bg-danger/10 text-danger",
  help_acknowledged: "bg-caution/10 text-caution",
  safe: "bg-safe/10 text-safe",
  trip_ended: "bg-black/5 text-muted",
};

/** What a family member sees: status only, never a location (SPEC 5.15). */
export default function FamilyView() {
  const { t, lang } = useT();
  const { token } = useParams();
  const [d, setD] = useState<Fam | null>(null);
  const [err, setErr] = useState<Key | null>(null);
  useEffect(() => {
    const load = () => api<Fam>(`/family/${token}`).then((x) => { setD(x); setErr(null); }).catch((e) => {
      setErr(isNetworkError(e) ? "e_server" : "fam_gone");
      if (!isNetworkError(e)) setD(null); // turned off while the page was open: the last status goes too
    });
    load();
    const i = setInterval(load, 30000);
    return () => clearInterval(i);
  }, [token]);
  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-bold"><img src="/icon.svg" className="h-8 w-8" alt="" /> SafeTrail · {t("family")}</div>
        <LangSwitch />
      </div>
      {err && <div className="card mb-4 p-6 text-center text-muted">{t(err)}</div>}
      {d && (
        <div className="card p-6">
          <div className="flex items-center gap-3"><HeartHandshake className="text-brand" /><p className="text-xl font-bold">{d.first_name}</p></div>
          <p className="mt-1 text-muted">{d.route_name}</p>
          <span className={`chip mt-5 px-4 py-2 text-base ${STATUS[d.status] ?? STATUS.on_trip}`}>{t(`fam_${d.status}` as Key)}</span>
          <p className="mt-4 text-lg">{t("last_check_in")}: <b>{d.last_check_in_ago_s == null ? t("not_yet") : ago(Date.now() / 1000 - d.last_check_in_ago_s, lang)}</b></p>
          {d.acknowledged_at && <p className="mt-1 text-caution">{t("fam_ack_at", { t: hm(d.acknowledged_at) })}</p>}
        </div>
      )}
      <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted [text-wrap:balance]"><Lock size={14} className="shrink-0" /> {t("fam_privacy")}</p>
    </div>
  );
}
