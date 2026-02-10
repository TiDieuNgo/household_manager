
import React, { useEffect, useMemo, useState } from "react";

/** ======================= Types ======================= */

type Gender = "Male" | "Female" | "Other";
type MarriageStatus =
    | "Married"
    | "Single"
    | "Separated"
    | "Divorced"
    | "Other";

type Person = {
  id: string;
  baptismalName?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dob?: string;
  placeOfBirth?: string;
  gender?: Gender;
  baptismDate?: string;
  baptismAt?: string;
  firstCommunionDate?: string;
  confirmationDate?: string;
  relationship?: string;
  householdId?: string;
  isHead?: boolean;
  homeAddress?: string;
  email?: string;
  homePhone?: string;
  cellPhone?: string;
  marriageStatus?: MarriageStatus;
  marriageDate?: string;
  marriageAt?: string;
  notes?: string;
};

/** ======================= i18n (EN/VI) ======================= */

type Lang = "en" | "vi";

const i18n: Record<Lang, Record<string, string>> = {
  en: {
    appTitle: "Household Manager",
    headsOnly: "Showing only heads of household",
    searchPlaceholder: "Search head by name, phone, place, household...",
    addPerson: "+ Add Person",
    export: "Export",
    import: "Import",
    back: "Back",
    detailTitle: "Household Detail",
    householdMembers: "Household Members",
    addMember: "+ Add Member",
    tipHousehold: "Tip: Use the same Household ID (e.g., FAM-001) for all members of the family.",
    name: "Name",
    baptismal: "Baptismal",
    dob: "DOB",
    phone: "Phone",
    household: "Household",
    actions: "Actions",
    noHeads: "No heads yet. Click + Add Person, check Head of Household, and set a Household ID like FAM-001.",
    baptismalName: "Baptismal Name",
    firstName: "First Name",
    middleName: "Middle Name",
    lastName: "Last Name",
    dateOfBirth: "Date of Birth",
    placeOfBirth: "Place of Birth",
    gender: "Gender",
    baptismDate: "Baptism Date",
    baptismAt: "Baptism at",
    firstCommunionDate: "First Communion Date",
    confirmationDate: "Confirmation Date",
    relationship: "Relationship",
    homeAddress: "Home Address",
    email: "Email",
    homePhone: "Home Phone",
    cellPhone: "Cell Phone",
    marriageStatus: "Marriage Status",
    marriageDate: "Marriage Date",
    marriageAt: "Marriage at",
    notes: "Notes",
    headOfHousehold: "Head of Household",
    householdId: "Household ID",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    requiredName: "First and Last name are required",
    requiredHousehold: "Household ID is required",
    ageSuffix: "y",
    Married: "Married",
    Single: "Single",
    Separated: "Separated",
    Divorced: "Divorced",
    Other: "Other",
    Male: "Male",
    Female: "Female",
    OtherGender: "Other"
  },
  vi: {
    appTitle: "Quản Lý Hộ Gia Đình",
    headsOnly: "Chỉ hiển thị Chủ hộ",
    searchPlaceholder: "Tìm chủ hộ theo tên, điện thoại, nơi sinh, mã hộ...",
    addPerson: "+ Thêm Người",
    export: "Xuất",
    import: "Nhập",
    back: "Quay lại",
    detailTitle: "Chi Tiết Hộ Gia Đình",
    householdMembers: "Thành Viên Trong Hộ",
    addMember: "+ Thêm Thành Viên",
    tipHousehold: "Mẹo: Dùng cùng Mã Hộ (vd: FAM-001) cho tất cả thành viên trong gia đình.",
    name: "Họ và Tên",
    baptismal: "Tên Thánh",
    dob: "Ngày Sinh",
    phone: "Điện Thoại",
    household: "Mã Hộ",
    actions: "Thao Tác",
    noHeads: "Chưa có chủ hộ. Nhấn + Thêm Người, chọn Chủ hộ và đặt Mã Hộ như FAM-001.",
    baptismalName: "Tên Thánh",
    firstName: "Tên Gọi",
    middleName: "Tên Lót",
    lastName: "Tên Họ",
    dateOfBirth: "Ngày tháng năm sinh",
    placeOfBirth: "Nơi sinh",
    gender: "Giới tính",
    baptismDate: "Ngày rửa tội",
    baptismAt: "Nơi rửa tội",
    firstCommunionDate: "Rước lễ lần đầu",
    confirmationDate: "Thêm sức",
    relationship: "Quan hệ",
    homeAddress: "Địa chỉ nhà",
    email: "Email",
    homePhone: "Điện thoại nhà",
    cellPhone: "Điện thoại di động",
    marriageStatus: "Tình trạng hôn nhân",
    marriageDate: "Ngày hôn phối",
    marriageAt: "Địa điểm hôn phối",
    notes: "Ghi chú",
    headOfHousehold: "Chủ hộ",
    householdId: "Mã Hộ",
    save: "Lưu",
    cancel: "Hủy",
    edit: "Sửa",
    delete: "Xóa",
    requiredName: "Cần nhập Tên Gọi và Tên Họ",
    requiredHousehold: "Cần nhập Mã Hộ",
    ageSuffix: "t",
    Married: "Kết Hôn",
    Single: "Độc thân",
    Separated: "Ly Thân",
    Divorced: "Ly dị",
    Other: "Tình trạng khác",
    Male: "Nam",
    Female: "Nữ",
    OtherGender: "Khác"
  }
};

/** ======================= Storage & Utils ======================= */

const STORAGE_KEY = "household-manager-v5";

function loadPeople(): Person[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr;
    return [];
  } catch {
    return [];
  }
}
function savePeople(people: Person[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(people));
}

function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2,8)}`; }
function fmtDate(d?: string) {
  if (!d) return "";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString();
}
function calcAge(d?: string) {
  if (!d) return "";
  const birth = new Date(d);
  if (isNaN(birth.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return `${age}`;
}
function fullName(p: Person) {
  return [p.lastName, p.middleName, p.firstName].filter(Boolean).join(" ").trim();
}

/** ======================= App ======================= */

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const t = (k: string) => i18n[lang][k] ?? k;

  const [people, setPeople] = useState<Person[]>(loadPeople());
  const [view, setView] = useState<"list" | "detail">("list");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editPerson, setEditPerson] = useState<Person | null>(null);

  useEffect(() => savePeople(people), [people]);
  
  const [headsOnly, setHeadsOnly] = useState(true);
  const filteredPeople = useMemo(() => {
      const q = query.trim().toLowerCase();
      const list = headsOnly ? people.filter(p => p.isHead) : people;
      return list.filter(p => {
        const fields = [
          fullName(p),
          p.baptismalName,
          p.cellPhone,
          p.homePhone,
          p.placeOfBirth,
          p.householdId
        ].filter(Boolean).map(String);
        return !q || fields.some(v => v.toLowerCase().includes(q));
      });
    }, [people, query, headsOnly]);


  function goDetail(id: string) {
    setSelectedId(id);
    setView("detail");
  }

  function onCreate() {
    setEditPerson(null);
    setShowForm(true);
  }
  function onEdit(p: Person) {
    setEditPerson(p);
    setShowForm(true);
  }
  function onAddMember(householdId: string) {
    const init: Person = {
      id: uid(),
      baptismalName: "",
      firstName: "",
      middleName: "",
      lastName: "",
      dob: "",
      placeOfBirth: "",
      gender: "Other",
      baptismDate: "",
      baptismAt: "",
      firstCommunionDate: "",
      confirmationDate: "",
      relationship: "",
      householdId,
      isHead: false,
      homeAddress: "",
      email: "",
      homePhone: "",
      cellPhone: "",
      marriageStatus: "Single",
      marriageDate: "",
      marriageAt: "",
      notes: ""
    };
    setEditPerson(init);
    setShowForm(true);
  }

  function onSubmitPerson(p: Person) {
    setPeople(prev => {
      let next = [...prev];
      const exists = next.findIndex(x => x.id === p.id);
      if (p.isHead && p.householdId) {
        next = next.map(x =>
            x.householdId === p.householdId && x.id !== p.id ? { ...x, isHead: false } : x
        );
      }
      if (exists >= 0) next[exists] = p;
      else next.unshift(p);
      return next;
    });
    setShowForm(false);
    if (view === "detail") setSelectedId(p.id);
  }

  function onDelete(id: string) {
    if (!confirm("Delete this record?")) return;
    setPeople(prev => prev.filter(p => p.id !== id));
    if (selectedId === id) { setView("list"); setSelectedId(null); }
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(people, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "people.json"; a.click();
    URL.revokeObjectURL(url);
  }
  function importJSON(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!Array.isArray(data)) throw new Error("Invalid JSON");
        const cleaned: Person[] = data.map((x: any) => ({
          id: x.id ?? uid(),
          baptismalName: x.baptismalName ?? "",
          firstName: x.firstName ?? "",
          middleName: x.middleName ?? "",
          lastName: x.lastName ?? "",
          dob: x.dob ?? "",
          placeOfBirth: x.placeOfBirth ?? "",
          gender: (x.gender ?? "Other") as Gender,
          baptismDate: x.baptismDate ?? "",
          baptismAt: x.baptismAt ?? "",
          firstCommunionDate: x.firstCommunionDate ?? "",
          confirmationDate: x.confirmationDate ?? "",
          relationship: x.relationship ?? "",
          householdId: x.householdId ?? "",
          isHead: !!x.isHead,
          homeAddress: x.homeAddress ?? "",
          email: x.email ?? "",
          homePhone: x.homePhone ?? "",
          cellPhone: x.cellPhone ?? "",
          marriageStatus: (x.marriageStatus ?? "Single") as MarriageStatus,
          marriageDate: x.marriageDate ?? "",
          marriageAt: x.marriageAt ?? "",
          notes: x.notes ?? ""
        }));
        const seen = new Set<string>();
        for (const p of cleaned) {
          if (p.isHead && p.householdId) {
            if (seen.has(p.householdId)) p.isHead = false;
            else seen.add(p.householdId);
          }
        }
        setPeople(cleaned);
      } catch (err: any) {
        alert("Failed to import: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const selected = selectedId ? people.find(p => p.id === selectedId) ?? null : null;

  return (
      <div>
        <header className="header">
          <div className="header-inner">
            <div className="h1">🏠 {t("appTitle")}</div>
            <div className="row">
              <button className="button" onClick={() => setLang(prev => prev === "en" ? "vi" : "en")}>
                {lang === "en" ? "VI" : "EN"}
              </button>
              <button className="button" onClick={exportJSON}>{t("export")}</button>
              <label className="button" style={{ cursor: "pointer" }}>
                {t("import")}
                <input type="file" accept="application/json" hidden onChange={importJSON} />
              </label>
              <button className="button primary" onClick={onCreate}>{t("addPerson")}</button>
            </div>
          </div>
        </header>

        <main className="container">
          {view === "list" && (
  <div className="grid" style={{ gap: 8 }}>
    <div className="card">
      <div className="toolbar">
          <input
            className="input search"
            placeholder={t("searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        
          {/* New checkbox for toggling heads only */}
          <label style={{ marginLeft: 12 }}>
            <input
              type="checkbox"
              checked={headsOnly}
              onChange={(e) => setHeadsOnly(e.target.checked)}
              style={{ marginRight: 4 }}
            />
            {t("headsOnly")}
          </label>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>{t("name")}</th>
              <th>{t("baptismal")}</th>
              <th>{t("dob")}</th>
              <th>{t("phone")}</th>
              <th>{t("household")}</th>
              <th style={{ textAlign: "right" }}>{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {filteredPeople.length === 0 && (
              <tr>
                <td colSpan={9} className="empty">{t("noHeads")}</td>
              </tr>
            )}
            {filteredPeople.map(p => (
              <tr key={p.id}>
                <td>
                  <a
                    className="link"
                    href="#"
                    onClick={(e) => { e.preventDefault(); goDetail(p.id); }}
                  >
                    {fullName(p)}
                  </a>
                </td>
                <td>{p.baptismalName || ""}</td>
                <td>{fmtDate(p.dob)} {p.dob ? `(${calcAge(p.dob)}${t("ageSuffix")})` : ""}</td>
                <td>{p.cellPhone || p.homePhone || ""}</td>
                <td>{p.householdId || ""}</td>
                <td style={{ textAlign: "right" }}>
                  <button className="button" onClick={() => onEdit(p)}>{t("edit")}</button>{" "}
                  <button className="button danger" onClick={() => onDelete(p.id)}>{t("delete")}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}


          {view === "detail" && selected && (
              <Detail
                  lang={lang}
                  t={t}
                  person={selected}
                  all={people}
                  onBack={() => setView("list")}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onAddMember={onAddMember}
              />
          )}
        </main>

        {showForm && (
            <Modal onClose={() => setShowForm(false)}>
              <PersonForm
                  lang={lang}
                  t={t}
                  initial={editPerson ?? undefined}
                  onCancel={() => setShowForm(false)}
                  onSave={onSubmitPerson}
              />
            </Modal>
        )}
      </div>
  );
}

/** ======================= Detail ======================= */
function Detail({ lang, t, person, all, onBack, onEdit, onDelete, onAddMember }: {
  lang: "en" | "vi";
  t: (k: string) => string;
  person: Person; all: Person[];
  onBack: () => void; onEdit: (p: Person) => void; onDelete: (id: string) => void;
  onAddMember: (householdId: string) => void;
}) {
  const members = useMemo(
      () => all.filter(x => x.householdId && x.householdId === person.householdId),
      [all, person]
  );
  return (
      <div className="grid" style={{ gap: 16 }}>
        <div className="row">
          <button className="button" onClick={onBack}>← {t("back")}</button>
          <div className="h1">{t("detailTitle")}</div>
        </div>

        {/* Head of household detail card */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>
                {fullName(person)} {person.isHead && <span className="badge">{t("headOfHousehold")}</span>}
              </div>
              {person.baptismalName && <div className="note">{t("baptismalName")}: {person.baptismalName}</div>}
            </div>
            <div className="row">
              <button className="button" onClick={() => onEdit(person)}>{t("edit")}</button>
              <button className="button danger" onClick={() => onDelete(person.id)}>{t("delete")}</button>
            </div>
          </div>

          <div className="grid grid-3" style={{ marginTop: 10 }}>
            <Field label={t("dateOfBirth")} value={`${fmtDate(person.dob)} ${person.dob ? `(${calcAge(person.dob)}${t("ageSuffix")})` : ""}`} />
            <Field label={t("placeOfBirth")} value={person.placeOfBirth} />
            <Field label={t("gender")} value={person.gender} />
            <Field label={t("baptismDate")} value={fmtDate(person.baptismDate)} />
            <Field label={t("baptismAt")} value={person.baptismAt} />
            <Field label={t("firstCommunionDate")} value={fmtDate(person.firstCommunionDate)} />
            <Field label={t("confirmationDate")} value={fmtDate(person.confirmationDate)} />
            <Field label={t("relationship")} value={person.relationship} />
            <Field label={t("householdId")} value={person.householdId} />
            <Field label={t("homeAddress")} value={person.homeAddress} />
            <Field label={t("email")} value={person.email} />
            <Field label={t("homePhone")} value={person.homePhone} />
            <Field label={t("cellPhone")} value={person.cellPhone} />
            <Field label={t("marriageStatus")} value={person.marriageStatus ? t(person.marriageStatus) : ""} />
            <Field label={t("marriageDate")} value={fmtDate(person.marriageDate)} />
            <Field label={t("marriageAt")} value={person.marriageAt} />
          </div>

          {person.notes && (
              <div style={{ marginTop: 8 }}>
                <div className="label">{t("notes")}</div>
                <div className="value">{person.notes}</div>
              </div>
          )}
        </div>

        {/* Household Members BELOW as a table with key fields */}
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div style={{ fontWeight: 700 }}>{t("householdMembers")} ({members.length})</div>
            <button className="button primary" onClick={() => onAddMember(person.householdId || "")}>{t("addMember")}</button>
          </div>

          {members.length === 0 ? (
              <div className="note" style={{ marginTop: 8 }}>No members found.</div>
          ) : (
              <div className="table-wrap mt-2">
                <table className="table">
                  <thead>
                  <tr>
                    <th>{t("name")}</th>
                    <th>{t("baptismal")}</th>
                    <th>{t("dob")}</th>
                    <th>{t("phone")}</th>
                    <th>{t("relationship")}</th>
                    <th style={{ textAlign: "right" }}>{t("actions")}</th>
                  </tr>
                  </thead>
                  <tbody>
                  {members.map(m => (
                      <tr key={m.id}>
                        <td style={{ fontWeight: 600 }}>{fullName(m)} {m.isHead && <span className="badge">{t("headOfHousehold")}</span>}</td>
                        <td>{m.baptismalName || ""}</td>
                        <td>{fmtDate(m.dob)} {m.dob ? `(${calcAge(m.dob)}${t("ageSuffix")})` : ""}</td>
                        <td>{m.cellPhone || m.homePhone || ""}</td>
                        <td>{m.relationship || ""}</td>
                        <td style={{ textAlign: "right" }}>
                          <button className="button" onClick={() => onEdit(m)}>{t("edit")}</button>{" "}
                          <button className="button danger" onClick={() => onDelete(m.id)}>{t("delete")}</button>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>
              </div>
          )}
          <div className="note mt-2">{t("tipHousehold")}</div>
        </div>
      </div>
  );
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
      <div>
        <div className="label">{label}</div>
        <div className="value">{value || <span className="note">—</span>}</div>
      </div>
  );
}

/** ======================= Modal & Form ======================= */
function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
      <div style={{ position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }} onClick={onClose} />
        <div className="card" style={{ position: "relative", width: "95vw", maxWidth: 880 }} onClick={(e) => e.stopPropagation()}>
          {children}
        </div>
      </div>
  );
}

function PersonForm({
                      lang, t, initial, onCancel, onSave
                    }: {
  lang: "en" | "vi";
  t: (k: string) => string;
  initial?: Person;
  onCancel: () => void;
  onSave: (p: Person) => void;
}) {
  const [form, setForm] = useState<Person>(() => initial ?? {
    id: uid(),
    baptismalName: "",
    firstName: "",
    middleName: "",
    lastName: "",
    dob: "",
    placeOfBirth: "",
    gender: "Other",
    baptismDate: "",
    baptismAt: "",
    firstCommunionDate: "",
    confirmationDate: "",
    relationship: "",
    householdId: "",
    isHead: false,
    homeAddress: "",
    email: "",
    homePhone: "",
    cellPhone: "",
    marriageStatus: "Single",
    marriageDate: "",
    marriageAt: "",
    notes: ""
  });

  useEffect(() => { if (initial) setForm(initial); }, [initial]);

  function update<K extends keyof Person>(key: K, value: Person[K]) {
    setForm(f => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return alert(t("requiredName"));
    if (!form.householdId?.trim()) return alert(t("requiredHousehold"));
    onSave(form);
  }

  return (
      <form onSubmit={submit}>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{initial ? t("edit") : t("addPerson")}</div>
          <div className="row">
            <input id="isHead" type="checkbox" checked={!!form.isHead} onChange={(e) => update("isHead", e.target.checked)} />
            <label htmlFor="isHead">{t("headOfHousehold")}</label>
          </div>
        </div>

        <div className="form-grid">
          <TextInput label={`${t("baptismalName")} / Tên Thánh`} value={form.baptismalName || ""} onChange={(v) => update("baptismalName", v)} />
          <TextInput label={`${t("firstName")} / Tên Gọi *`} value={form.firstName} onChange={(v) => update("firstName", v)} />
          <TextInput label={`${t("middleName")} / Tên Lót`} value={form.middleName || ""} onChange={(v) => update("middleName", v)} />
          <TextInput label={`${t("lastName")} / Tên Họ *`} value={form.lastName} onChange={(v) => update("lastName", v)} />
          <TextInput label={`${t("dateOfBirth")} / Ngày sinh`} type="date" value={form.dob || ""} onChange={(v) => update("dob", v)} />
          <TextInput label={`${t("placeOfBirth")} / Nơi sinh`} value={form.placeOfBirth || ""} onChange={(v) => update("placeOfBirth", v)} />
          <SelectInput label={`${t("gender")} / Giới tính`} value={form.gender || "Other"} onChange={(v) => update("gender", v as Gender)}
                       options={[["Male", t("Male") + " / Nam"], ["Female", t("Female") + " / Nữ"], ["Other", t("OtherGender") + " / Khác"]]} />
          <TextInput label={`${t("baptismDate")} / Ngày rửa tội`} type="date" value={form.baptismDate || ""} onChange={(v) => update("baptismDate", v)} />
          <TextInput label={`${t("baptismAt")} / Nơi rửa tội`} value={form.baptismAt || ""} onChange={(v) => update("baptismAt", v)} />
          <TextInput label={`${t("firstCommunionDate")} / Rước lễ lần đầu`} type="date" value={form.firstCommunionDate || ""} onChange={(v) => update("firstCommunionDate", v)} />
          <TextInput label={`${t("confirmationDate")} / Thêm sức`} type="date" value={form.confirmationDate || ""} onChange={(v) => update("confirmationDate", v)} />
          <TextInput label={`${t("relationship")} / Quan hệ`} value={form.relationship || ""} onChange={(v) => update("relationship", v)} />
          <TextInput label={`${t("householdId")} / Mã Hộ *`} value={form.householdId || ""} onChange={(v) => update("householdId", v)} placeholder="e.g., FAM-001" />
          <TextInput label={`${t("homeAddress")} / Địa chỉ nhà`} value={form.homeAddress || ""} onChange={(v) => update("homeAddress", v)} />
          <TextInput label={`${t("email")} / Email`} type="email" value={form.email || ""} onChange={(v) => update("email", v)} />
          <TextInput label={`${t("homePhone")} / Điện thoại nhà`} value={form.homePhone || ""} onChange={(v) => update("homePhone", v)} />
          <TextInput label={`${t("cellPhone")} / Điện thoại di động`} value={form.cellPhone || ""} onChange={(v) => update("cellPhone", v)} />
          <SelectInput label={`${t("marriageStatus")} / Tình trạng hôn nhân`}
                       value={form.marriageStatus || "Single"} onChange={(v) => update("marriageStatus", v as MarriageStatus)}
                       options={[
                         ["Married", t("Married") + " / Kết Hôn"],
                         ["Single", t("Single") + " / Độc thân"],
                         ["Separated", t("Separated") + " / Ly Thân"],
                         ["Divorced", t("Divorced") + " / Ly dị"],
                         ["Other", t("Other") + " / Tình trạng khác"],
                       ]}
          />
          <TextInput label={`${t("marriageDate")} / Ngày hôn phối`} type="date" value={form.marriageDate || ""} onChange={(v) => update("marriageDate", v)} />
          <TextInput label={`${t("marriageAt")} / Địa điểm hôn phối`} value={form.marriageAt || ""} onChange={(v) => update("marriageAt", v)} />
          <div style={{ gridColumn: "1 / -1" }}>
            <label className="label">{t("notes")} / Ghi chú</label>
            <textarea
                value={form.notes || ""}
                onChange={(e) => update("notes", e.target.value)}
                className="input"
                style={{ width: "100%", minHeight: 80, resize: "vertical" }}
                placeholder="..."
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="button" type="button" onClick={onCancel}>{t("cancel")}</button>
          <button className="button primary" type="submit">{t("save")}</button>
        </div>
      </form>
  );
}

function TextInput({
                     label, value, onChange, placeholder, type = "text"
                   }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
      <div>
        <div className="label">{label}</div>
        <input className="input" type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      </div>
  );
}

function SelectInput({
                       label, value, onChange, options
                     }: {
  label: string; value: string; onChange: (v: string) => void; options: [string, string][];
}) {
  return (
      <div>
        <div className="label">{label}</div>
        <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
        </select>
      </div>
  );
}
