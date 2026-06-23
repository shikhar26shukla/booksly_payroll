export function formatFormDisplayName(form: { name: string; clientId?: string }) {
  if (!form.clientId) return form.name;
  const prefix = `${form.clientId} `;
  return form.name.startsWith(prefix) ? form.name.slice(prefix.length) : form.name;
}

export function formatFormClientLabel(form: { clientName: string; clientId?: string }) {
  if (!form.clientId) return form.clientName;
  const prefix = `${form.clientId} `;
  return form.clientName.startsWith(prefix)
    ? form.clientName
    : `${form.clientId} ${form.clientName}`;
}
