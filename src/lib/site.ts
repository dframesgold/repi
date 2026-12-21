// Datos generales de la web. Si cambia el correo de contacto, se cambia aquí.
export const site = {
  name: "Repi",
  url: "https://somosrepi.com",
  contactEmail: "ventas@somosrepi.com",
};

export const contactHref = `mailto:${site.contactEmail}?subject=${encodeURIComponent(
  "Quiero probar Repi en mi negocio",
)}`;
