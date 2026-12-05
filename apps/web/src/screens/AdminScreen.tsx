import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle, ArrowUpDown, FileText, HardDrive, RefreshCw, Search, Shield, Trash2, Users, X,
} from "lucide-react";
import { Button, cn } from "@inbox/ui";
import { useApi } from "../state/api";
import { useAuth } from "../state/auth";
import { useModals } from "../modals/ModalProvider";
import { formatBytes, formatDateTime } from "../lib/format";
import "./admin.css";

type SortKey = "name" | "createdAt" | "items" | "bytesUsed";

const L = {
  ru: {
    search: "Поиск по имени или почте",
    sort: "Сортировка",
    refresh: "Обновить",
    loadFailed: "Не удалось загрузить данные",
    loadFailedBody: "Сервер не ответил. Проверьте соединение и попробуйте снова.",
    deleted: "Пользователь удалён",
    deleteFailed: "Не удалось удалить пользователя",
    found: "Найдено",
    nothingFound: "Никто не подходит под фильтр",
    clear: "Сбросить",
    share: "Доля хранилища",
    byName: "По имени",
    byDate: "По дате регистрации",
    byItems: "По числу материалов",
    byBytes: "По объёму",
  },
  en: {
    search: "Search by name or email",
    sort: "Sort",
    refresh: "Refresh",
    loadFailed: "Could not load data",
    loadFailedBody: "The server did not respond. Check the connection and try again.",
    deleted: "User deleted",
    deleteFailed: "Could not delete the user",
    found: "Found",
    nothingFound: "No one matches the filter",
    clear: "Clear",
    share: "Storage share",
    byName: "By name",
    byDate: "By registration date",
    byItems: "By item count",
    byBytes: "By storage",
  },
};

export function AdminScreen() {
  const { t, i18n } = useTranslation();
  const api = useApi();
  const { session } = useAuth();
  const { openConfirm } = useModals();
  const queryClient = useQueryClient();
  const ru = !String(i18n.language || "ru").toLowerCase().startsWith("en");
  const s = ru ? L.ru : L.en;

  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [asc, setAsc] = useState(false);
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  type Overview = Awaited<ReturnType<typeof api.adminOverview>>;

  const overview = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => api.adminOverview(),
    retry: false,
  });

  const deleteUser = useMutation({
    mutationFn: (id: string) => api.adminDeleteUser(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ["admin-overview"] });
      const prev = queryClient.getQueryData<Overview>(["admin-overview"]);
      queryClient.setQueryData<Overview>(["admin-overview"], (old) =>
        old
          ? {
              ...old,
              users: old.users.filter((u) => u.id !== id),
              totals: { ...old.totals, users: Math.max(0, old.totals.users - 1) },
            }
          : old,
      );
      return { prev };
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["admin-overview"], ctx.prev);
      setBanner({ kind: "err", text: s.deleteFailed });
    },
    onSuccess: () => setBanner({ kind: "ok", text: s.deleted }),
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["admin-overview"] }),
  });

  const data = overview.data;

  const rows = useMemo(() => {
    const list = data?.users ?? [];
    const needle = q.trim().toLowerCase();
    const filtered = needle
      ? list.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(needle))
      : list.slice();
    const dir = asc ? 1 : -1;
    return filtered.sort((a, b) => {
      if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
      if (sortKey === "createdAt")
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
      return ((a[sortKey] as number) - (b[sortKey] as number)) * dir;
    });
  }, [data, q, sortKey, asc]);

  const errText = overview.error instanceof Error ? overview.error.message : "";
  const networkish = /fetch|network|timeout|abort|connection|ECONN/i.test(errText);
  const forbidden = !networkish;

  if (overview.isError && forbidden) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
        <Shield size={32} strokeWidth={1.5} className="text-text-tertiary" aria-hidden />
        <h1 className="text-lg font-semibold text-text">{t("admin.denied")}</h1>
        <p className="text-base text-text-secondary">{t("admin.deniedBody")}</p>
      </div>
    );
  }

  if (overview.isError) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <AlertTriangle size={32} strokeWidth={1.5} className="text-danger" aria-hidden />
        <h1 className="text-lg font-semibold text-text">{s.loadFailed}</h1>
        <p className="max-w-sm text-base text-text-secondary">{s.loadFailedBody}</p>
        <Button size="sm" onClick={() => void overview.refetch()}>
          <RefreshCw size={14} strokeWidth={1.5} aria-hidden />
          {t("common.retry")}
        </Button>
      </div>
    );
  }

  const totalBytes = data?.totals.bytesUsed ?? 0;
  const stats: Array<[string, string | number | undefined, typeof Users]> = [
    ["admin.users", data?.totals.users, Users],
    ["admin.items", data?.totals.items, FileText],
    ["admin.storage", data ? formatBytes(data.totals.bytesUsed) : undefined, HardDrive],
  ];

  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setAsc((v) => !v);
    else { setSortKey(k); setAsc(k === "name"); }
  };

  const askDelete = (u: { id: string; email: string }) =>
    openConfirm({
      title: t("admin.deleteTitle"),
      body: t("admin.deleteBody", { email: u.email }),
      confirmLabel: t("admin.deleteConfirm"),
      danger: true,
      onConfirm: () => deleteUser.mutateAsync(u.id),
    });

  return (
    <div className="admin-scroll mx-auto w-full min-w-0 max-w-4xl overflow-y-auto p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="min-w-0 flex-1 text-xl font-semibold text-text">{t("admin.title")}</h1>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => void overview.refetch()}
          disabled={overview.isFetching}
          aria-label={s.refresh}
        >
          <RefreshCw size={14} strokeWidth={1.5} aria-hidden className={cn(overview.isFetching && "admin-spin")} />
          <span className="hidden sm:inline">{s.refresh}</span>
        </Button>
      </div>

      {banner && (
        <div
          role="status"
          className={cn(
            "mt-3 flex items-center gap-2 rounded-control border px-3 py-2 text-sm",
            banner.kind === "ok"
              ? "border-accent/40 bg-accent-subtle text-text"
              : "border-danger/40 bg-surface-subtle text-danger",
          )}
        >
          <span className="min-w-0 flex-1 break-words">{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} aria-label={s.clear}
            className="shrink-0 rounded p-1 text-text-tertiary hover:text-text">
            <X size={14} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map(([label, value, Icon]) => (
          <div key={label} className="admin-stat rounded-card border border-border bg-surface p-3">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-control bg-accent-subtle text-accent">
                <Icon size={14} strokeWidth={1.6} aria-hidden />
              </span>
              <span className="min-w-0 truncate text-xs text-text-tertiary">{t(label)}</span>
            </div>
            <div className="tnum mt-2 text-lg font-semibold text-text">
              {overview.isPending ? <span className="inline-block h-5 w-16 animate-pulse rounded bg-surface-subtle" /> : value ?? "—"}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={15} strokeWidth={1.5} aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={s.search}
            aria-label={s.search}
            className="h-10 w-full min-w-0 rounded-control border border-border bg-surface pl-9 pr-3 text-base text-text outline-none focus:border-accent"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="admin-sort">{s.sort}</label>
          <select
            id="admin-sort"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="h-10 min-w-0 flex-1 rounded-control border border-border bg-surface px-2 text-sm text-text outline-none focus:border-accent sm:flex-none"
          >
            <option value="createdAt">{s.byDate}</option>
            <option value="name">{s.byName}</option>
            <option value="items">{s.byItems}</option>
            <option value="bytesUsed">{s.byBytes}</option>
          </select>
          <Button size="sm" variant="ghost" onClick={() => setAsc((v) => !v)}
            aria-label={`${s.sort}: ${asc ? "↑" : "↓"}`}>
            <ArrowUpDown size={14} strokeWidth={1.5} aria-hidden />
            <span className="tnum">{asc ? "↑" : "↓"}</span>
          </Button>
        </div>
      </div>

      {q.trim() && (
        <p className="mt-2 text-xs text-text-tertiary" aria-live="polite">
          {s.found}: <span className="tnum">{rows.length}</span>
        </p>
      )}

      {overview.isPending && (
        <div className="mt-3 flex flex-col gap-2" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-card border border-border bg-surface" />
          ))}
        </div>
      )}

      {/* Мобильные карточки: удаление доступно без горизонтальной прокрутки */}
      <div className="mt-3 flex flex-col gap-2 md:hidden">
        {rows.map((u) => {
          const isSelf = u.id === session?.user?.id;
          const share = totalBytes > 0 ? Math.round((u.bytesUsed / totalBytes) * 100) : 0;
          return (
            <article key={u.id} className="admin-card min-w-0 rounded-card border border-border bg-surface p-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="break-words text-base font-medium text-text">
                    {u.name}
                    {isSelf && <span className="ml-2 text-xs font-normal text-text-tertiary">({t("admin.self")})</span>}
                  </h2>
                  <p className="mt-0.5 break-all text-sm text-text-secondary">{u.email}</p>
                </div>
                {!isSelf && (
                  <button type="button" onClick={() => askDelete(u)}
                    aria-label={t("admin.delete")} title={t("admin.delete")}
                    className="shrink-0 rounded-control border border-border p-2 text-text-tertiary hover:border-danger/50 hover:text-danger">
                    <Trash2 size={16} strokeWidth={1.5} aria-hidden />
                  </button>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-tertiary">
                <span>{formatDateTime(u.createdAt)}</span>
                <span className="tnum">{t("admin.itemsCol")}: {u.items}</span>
                <span className="tnum">{formatBytes(u.bytesUsed)}</span>
              </div>
              <div className="admin-bar mt-2" role="img" aria-label={`${s.share}: ${share}%`}>
                <i style={{ width: `${share}%` }} />
              </div>
            </article>
          );
        })}
      </div>

      {/* Десктоп: таблица с сортировкой по заголовкам */}
      <div className="admin-scroll mt-3 hidden overflow-x-auto rounded-card border border-border md:block">
        <table className="w-full min-w-[640px] text-base">
          <thead>
            <tr className="border-b border-border bg-surface-subtle text-left text-xs text-text-tertiary">
              {([["name", "admin.name"], ["createdAt", "admin.registered"], ["items", "admin.itemsCol"], ["bytesUsed", "admin.bytesCol"]] as Array<[SortKey, string]>).map(([k, label]) => (
                <th key={k} className={cn("px-3 py-2 font-medium", (k === "items" || k === "bytesUsed") && "text-right")}>
                  <button type="button" onClick={() => toggleSort(k)}
                    className={cn("inline-flex items-center gap-1 hover:text-text", sortKey === k && "text-accent")}>
                    {t(label)}
                    {sortKey === k && <span className="tnum">{asc ? "↑" : "↓"}</span>}
                  </button>
                </th>
              ))}
              <th className="px-3 py-2 font-medium">{t("admin.email")}</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => {
              const isSelf = u.id === session?.user?.id;
              return (
                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-surface-subtle">
                  <td className="max-w-[180px] truncate px-3 py-2 text-text" title={u.name}>
                    {u.name}
                    {isSelf && <span className="ml-2 text-xs text-text-tertiary">({t("admin.self")})</span>}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{formatDateTime(u.createdAt)}</td>
                  <td className="tnum px-3 py-2 text-right text-text">{u.items}</td>
                  <td className="tnum px-3 py-2 text-right text-text-secondary">{formatBytes(u.bytesUsed)}</td>
                  <td className="max-w-[220px] truncate px-3 py-2 text-text-secondary" title={u.email}>{u.email}</td>
                  <td className="px-3 py-2 text-right">
                    {!isSelf && (
                      <button type="button" onClick={() => askDelete(u)}
                        aria-label={t("admin.delete")} title={t("admin.delete")}
                        className="rounded p-1.5 text-text-tertiary hover:bg-surface-subtle hover:text-danger">
                        <Trash2 size={16} strokeWidth={1.5} aria-hidden />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!overview.isPending && rows.length === 0 && (
        <p className="mt-4 rounded-card border border-border bg-surface px-3 py-6 text-center text-text-tertiary">
          {q.trim() ? s.nothingFound : t("admin.empty")}
        </p>
      )}
    </div>
  );
}
